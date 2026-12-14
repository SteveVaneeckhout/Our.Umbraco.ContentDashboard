using Our.Umbraco.ContentDashboard.ViewModels;
using Umbraco.Cms.Core.Actions;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security.Authorization;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Infrastructure.Persistence.Querying;

namespace Our.Umbraco.ContentDashboard.Services;

/// <inheritdoc />
public sealed class ContentPinService : IContentPinService
{
    /// <summary>The <c>umbracoUserData</c> group every pin is stored under. The identifier is the document key.</summary>
    internal const string Group = "ContentDashboard.Pin";

    /// <summary>
    ///     How many stored pins are read at once. Higher than <see cref="IContentPinService.MaxPins" />, because
    ///     a pin on a trashed page, or on one the user can no longer browse, is kept but not shown, and does
    ///     not count towards the limit.
    /// </summary>
    private const int MaxStoredPins = 500;

    private readonly IContentPermissionAuthorizer _contentPermissionAuthorizer;
    private readonly IContentService _contentService;
    private readonly IContentTypeService _contentTypeService;
    private readonly IUserDataService _userDataService;

    public ContentPinService(
        IUserDataService userDataService,
        IContentService contentService,
        IContentTypeService contentTypeService,
        IContentPermissionAuthorizer contentPermissionAuthorizer)
    {
        _contentTypeService = contentTypeService;
        _userDataService = userDataService;
        _contentService = contentService;
        _contentPermissionAuthorizer = contentPermissionAuthorizer;
    }

    /// <inheritdoc />
    public async Task<IEnumerable<PinnedDocumentResponseModel>> GetPinnedAsync(IUser user)
    {
        IContent[] documents = await GetVisiblePinnedDocumentsAsync(user);
        if (documents.Length == 0)
        {
            return [];
        }

        // Only a document type that allows children can have one, and only with Create permission on it.
        // IContent only carries the slim content type; the full one (cached by Umbraco) knows its children.
        Dictionary<Guid, bool> allowsChildren = documents
            .Select(document => document.ContentType.Key)
            .Distinct()
            .ToDictionary(key => key, key => _contentTypeService.Get(key)?.AllowedContentTypes?.Any() ?? false);
        Guid[] couldHaveChildren = documents
            .Where(document => allowsChildren[document.ContentType.Key])
            .Select(document => document.Key)
            .ToArray();
        ISet<Guid> canCreateChild = couldHaveChildren.Length == 0
            ? new HashSet<Guid>()
            : await _contentPermissionAuthorizer.FilterAuthorizedAsync(
                user,
                couldHaveChildren,
                new HashSet<string> { ActionNew.ActionLetter });

        return documents
            .Select(document => new PinnedDocumentResponseModel
            {
                Id = document.Key,
                Name = document.Name ?? string.Empty,
                ContentTypeId = document.ContentType.Key,
                ContentTypeAlias = document.ContentType.Alias,
                Icon = document.ContentType.Icon,
                Published = document.Published,
                Edited = document.Edited,
                UpdateDate = new DateTimeOffset(document.UpdateDate.ToUniversalTime(), TimeSpan.Zero),
                CanCreateChild = canCreateChild.Contains(document.Key),
            })
            .OrderBy(pin => pin.Name, StringComparer.CurrentCultureIgnoreCase)
            .ToArray();
    }

    /// <inheritdoc />
    public async Task<PinOperationStatus> PinAsync(IUser user, Guid documentKey)
    {
        IContent? document = _contentService.GetById(documentKey);
        if (document is null || document.Trashed)
        {
            return PinOperationStatus.NotFound;
        }

        if (await _contentPermissionAuthorizer.IsDeniedAsync(user, documentKey, ActionBrowse.ActionLetter))
        {
            return PinOperationStatus.Forbidden;
        }

        IUserData[] stored = await GetStoredPinsAsync(user.Key, [Identifier(documentKey)]);
        if (stored.Length > 0)
        {
            return PinOperationStatus.Success;
        }

        if ((await GetVisiblePinnedDocumentsAsync(user)).Length >= IContentPinService.MaxPins)
        {
            return PinOperationStatus.LimitReached;
        }

        await _userDataService.CreateAsync(new UserData
        {
            Key = Guid.NewGuid(),
            UserKey = user.Key,
            Group = Group,
            Identifier = Identifier(documentKey),
            Value = DateTimeOffset.UtcNow.ToString("O"),
        });

        return PinOperationStatus.Success;
    }

    /// <inheritdoc />
    public async Task UnpinAsync(IUser user, Guid documentKey)
    {
        foreach (IUserData pin in await GetStoredPinsAsync(user.Key, [Identifier(documentKey)]))
        {
            await _userDataService.DeleteAsync(pin.Key);
        }
    }

    /// <inheritdoc />
    public async Task RemovePinsForDocumentsAsync(IEnumerable<Guid> documentKeys)
    {
        string[] identifiers = documentKeys.Select(Identifier).Distinct().ToArray();
        if (identifiers.Length == 0)
        {
            return;
        }

        // Every user's pins on these documents, read in pages because a popular page may be pinned by many.
        while (true)
        {
            IUserData[] pins = (await _userDataService.GetAsync(0, MaxStoredPins, new PinFilter
            {
                Groups = [Group],
                Identifiers = identifiers,
            })).Items.ToArray();

            if (pins.Length == 0)
            {
                return;
            }

            foreach (IUserData pin in pins)
            {
                await _userDataService.DeleteAsync(pin.Key);
            }

            if (pins.Length < MaxStoredPins)
            {
                return;
            }
        }
    }

    private static string Identifier(Guid documentKey) => documentKey.ToString("D");

    /// <summary>
    ///     The user's pinned documents that still exist, are not trashed and that the user may browse.
    ///     Start nodes and permissions can change after a page was pinned, so this is checked on every read.
    /// </summary>
    private async Task<IContent[]> GetVisiblePinnedDocumentsAsync(IUser user)
    {
        Guid[] keys = (await GetStoredPinsAsync(user.Key, null))
            .Select(pin => Guid.TryParse(pin.Identifier, out Guid key) ? key : Guid.Empty)
            .Where(key => key != Guid.Empty)
            .Distinct()
            .ToArray();

        if (keys.Length == 0)
        {
            return [];
        }

        IContent[] documents = _contentService.GetByIds(keys).Where(document => document.Trashed is false).ToArray();
        if (documents.Length == 0)
        {
            return [];
        }

        ISet<Guid> browsable = await _contentPermissionAuthorizer.FilterAuthorizedAsync(
            user,
            documents.Select(document => document.Key),
            new HashSet<string> { ActionBrowse.ActionLetter });

        return documents.Where(document => browsable.Contains(document.Key)).ToArray();
    }

    private async Task<IUserData[]> GetStoredPinsAsync(Guid userKey, ICollection<string>? identifiers) =>
        (await _userDataService.GetAsync(0, MaxStoredPins, new PinFilter
        {
            UserKeys = [userKey],
            Groups = [Group],
            Identifiers = identifiers,
        })).Items.ToArray();

    /// <summary>Umbraco ships the filter as an interface only; this is the package's own implementation.</summary>
    private sealed class PinFilter : IUserDataFilter
    {
        public ICollection<Guid>? UserKeys { get; set; }

        public ICollection<string>? Groups { get; set; }

        public ICollection<string>? Identifiers { get; set; }
    }
}
