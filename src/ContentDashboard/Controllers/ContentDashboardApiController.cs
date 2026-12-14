using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Our.Umbraco.ContentDashboard.Services;
using Our.Umbraco.ContentDashboard.ViewModels;
using Umbraco.Cms.Api.Common.ViewModels.Pagination;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Entities;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Web.Common.Authorization;

namespace Our.Umbraco.ContentDashboard.Controllers;

/// <summary>
///     Backs the Content Dashboard: who owns which pages, what is scheduled, reassigning ownership, and the
///     pages each user has pinned.
/// </summary>
/// <remarks>
///     Anyone with Content section access works with their own pages. Looking at someone else's pages,
///     listing the owners and moving pages the user does not own are for administrators only - the
///     same split the dashboard's UI makes.
/// </remarks>
[ApiVersion("1.0")]
[ApiExplorerSettings(GroupName = "ContentDashboard")]
public class ContentDashboardApiController : ContentDashboardApiControllerBase
{
    private const int MaxTake = 500;

    private readonly IAuthorizationService _authorizationService;
    private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
    private readonly IContentOwnershipService _contentOwnershipService;
    private readonly IContentPinService _contentPinService;
    private readonly IEntityService _entityService;
    private readonly IUserIdKeyResolver _userIdKeyResolver;

    public ContentDashboardApiController(
        IAuthorizationService authorizationService,
        IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
        IContentOwnershipService contentOwnershipService,
        IContentPinService contentPinService,
        IEntityService entityService,
        IUserIdKeyResolver userIdKeyResolver)
    {
        _authorizationService = authorizationService;
        _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        _contentOwnershipService = contentOwnershipService;
        _contentPinService = contentPinService;
        _entityService = entityService;
        _userIdKeyResolver = userIdKeyResolver;
    }

    /// <summary>
    ///     Lists the documents owned by a user, defaulting to the current user. Only administrators can
    ///     list another user's documents.
    /// </summary>
    [HttpGet("documents")]
    [ProducesResponseType<PagedViewModel<OwnedDocumentResponseModel>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedViewModel<OwnedDocumentResponseModel>>> Documents(
        CancellationToken cancellationToken,
        Guid? ownerId = null,
        int skip = 0,
        int take = 50,
        OwnedDocumentSortField orderBy = OwnedDocumentSortField.UpdateDate,
        SortDirection direction = SortDirection.Descending)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        if (ownerId.HasValue && ownerId.Value != currentUser.Key && await IsAdminAsync() is false)
        {
            return Forbidden();
        }

        return await _contentOwnershipService.GetOwnedDocumentsAsync(
            ownerId ?? currentUser.Key,
            skip,
            ClampTake(take),
            orderBy,
            direction,
            cancellationToken);
    }

    /// <summary>
    ///     Lists pending publish/unpublish schedules for a user's documents, defaulting to the current user.
    ///     Administrators can pass another <c>ownerId</c>, or <c>allOwners=true</c> to see schedules across
    ///     every owner.
    /// </summary>
    [HttpGet("scheduled")]
    [ProducesResponseType<PagedViewModel<ScheduledDocumentResponseModel>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedViewModel<ScheduledDocumentResponseModel>>> Scheduled(
        CancellationToken cancellationToken,
        Guid? ownerId = null,
        bool allOwners = false,
        int skip = 0,
        int take = 50)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        Guid? owner = allOwners ? null : ownerId ?? currentUser.Key;
        if (owner != currentUser.Key && await IsAdminAsync() is false)
        {
            return Forbidden();
        }

        return await _contentOwnershipService.GetScheduledDocumentsAsync(
            owner,
            skip,
            ClampTake(take),
            cancellationToken);
    }

    /// <summary>
    ///     Lists every user that owns at least one document, with their document count. Administrators only.
    /// </summary>
    [HttpGet("owners")]
    [Authorize(Policy = AuthorizationPolicies.RequireAdminAccess)]
    [ProducesResponseType<IEnumerable<ContentOwnerResponseModel>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ContentOwnerResponseModel>>> Owners(
        CancellationToken cancellationToken)
        => Ok(await _contentOwnershipService.GetOwnersAsync(cancellationToken));

    /// <summary>
    ///     Moves specific documents to a new owner. Administrators can move any document; anyone else only
    ///     the documents they own.
    /// </summary>
    [HttpPost("transfer")]
    [ProducesResponseType<TransferOwnershipResponseModel>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<TransferOwnershipResponseModel>> Transfer(
        TransferOwnershipRequestModel request)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        if (request.DocumentIds.Length == 0)
        {
            return BadRequest("At least one document must be selected.");
        }

        if (await UserExistsAsync(request.NewOwnerId) is false)
        {
            return BadRequest("The new owner is not a known user.");
        }

        if (await IsAdminAsync() is false && OwnsAll(currentUser, request.DocumentIds) is false)
        {
            return Forbidden();
        }

        int affected = await _contentOwnershipService.TransferOwnershipAsync(
            request.DocumentIds,
            request.NewOwnerId,
            currentUser.Key);

        return new TransferOwnershipResponseModel { AffectedCount = affected };
    }

    /// <summary>
    ///     Moves every document owned by one user to another user. Administrators only - this is how
    ///     a departing editor's content gets handed over.
    /// </summary>
    [HttpPost("transfer-all")]
    [Authorize(Policy = AuthorizationPolicies.RequireAdminAccess)]
    [ProducesResponseType<TransferOwnershipResponseModel>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<TransferOwnershipResponseModel>> TransferAll(
        TransferAllOwnershipRequestModel request)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        if (request.FromUserId == request.ToUserId)
        {
            return BadRequest("The source and target user must be different.");
        }

        if (await UserExistsAsync(request.FromUserId) is false || await UserExistsAsync(request.ToUserId) is false)
        {
            return BadRequest("Both users must be known users.");
        }

        int affected = await _contentOwnershipService.TransferAllOwnershipAsync(
            request.FromUserId,
            request.ToUserId,
            currentUser.Key);

        return new TransferOwnershipResponseModel { AffectedCount = affected };
    }

    /// <summary>
    ///     Lists the pages the current user has pinned, sorted by name. Only the caller's own pins: there is
    ///     no way to read anyone else's, administrators included.
    /// </summary>
    [HttpGet("pins")]
    [ProducesResponseType<IEnumerable<PinnedDocumentResponseModel>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<PinnedDocumentResponseModel>>> Pins()
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        return Ok(await _contentPinService.GetPinnedAsync(currentUser));
    }

    /// <summary>
    ///     Pins a page for the current user. Any page the user may browse can be pinned, whoever owns it.
    ///     Pinning a page that is already pinned changes nothing.
    /// </summary>
    [HttpPut("pins/{documentId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Pin(Guid documentId)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        return await _contentPinService.PinAsync(currentUser, documentId) switch
        {
            PinOperationStatus.Success => NoContent(),
            PinOperationStatus.NotFound => NotFound(),
            PinOperationStatus.Forbidden => Problem(
                statusCode: StatusCodes.Status403Forbidden,
                title: "You do not have access to this page."),
            PinOperationStatus.LimitReached => BadRequest(
                $"At most {IContentPinService.MaxPins} pages can be pinned."),
            _ => throw new InvalidOperationException("Unknown pin status."),
        };
    }

    /// <summary>
    ///     Unpins a page for the current user. Unpinning a page that is not pinned changes nothing.
    /// </summary>
    [HttpDelete("pins/{documentId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Unpin(Guid documentId)
    {
        IUser? currentUser = CurrentUser();
        if (currentUser is null)
        {
            return Unauthorized();
        }

        await _contentPinService.UnpinAsync(currentUser, documentId);
        return NoContent();
    }

    private static int ClampTake(int take) => take switch
    {
        < 1 => 1,
        > MaxTake => MaxTake,
        _ => take,
    };

    private IUser? CurrentUser() => _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;

    private async Task<bool> IsAdminAsync() =>
        (await _authorizationService.AuthorizeAsync(User, AuthorizationPolicies.RequireAdminAccess)).Succeeded;

    private async Task<bool> UserExistsAsync(Guid userKey) => (await _userIdKeyResolver.TryGetAsync(userKey)).Success;

    /// <summary>
    ///     Whether every one of <paramref name="documentKeys" /> is a document owned by <paramref name="user" />.
    ///     A key that is not a document counts as not owned.
    /// </summary>
    private bool OwnsAll(IUser user, Guid[] documentKeys)
    {
        Guid[] keys = documentKeys.Distinct().ToArray();
        IEntitySlim[] documents = _entityService.GetAll(UmbracoObjectTypes.Document, keys).ToArray();
        return documents.Length == keys.Length && documents.All(document => document.CreatorId == user.Id);
    }

    // A plain 403. Forbid() would hand the request back to the authentication handler instead.
    private ObjectResult Forbidden() =>
        Problem(statusCode: StatusCodes.Status403Forbidden, title: "Only administrators can do this.");
}
