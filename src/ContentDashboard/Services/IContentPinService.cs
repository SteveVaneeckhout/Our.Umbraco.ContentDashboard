using Our.Umbraco.ContentDashboard.ViewModels;
using Umbraco.Cms.Core.Models.Membership;

namespace Our.Umbraco.ContentDashboard.Services;

/// <summary>
///     The pages each backoffice user has pinned to the top of their My Content tab.
/// </summary>
/// <remarks>
///     Pins are personal and live in Umbraco's own per-user key/value store (<c>umbracoUserData</c>), so
///     they never touch the document itself: pinning does not change ownership or <c>UpdateDate</c>.
/// </remarks>
public interface IContentPinService
{
    /// <summary>The most pages one user can pin.</summary>
    const int MaxPins = 50;

    /// <summary>
    ///     The documents <paramref name="user" /> has pinned that still exist, are not in the recycle bin
    ///     and that the user may still browse, sorted by name.
    /// </summary>
    Task<IEnumerable<PinnedDocumentResponseModel>> GetPinnedAsync(IUser user);

    /// <summary>Pins a document for <paramref name="user" />. Pinning it twice changes nothing.</summary>
    Task<PinOperationStatus> PinAsync(IUser user, Guid documentKey);

    /// <summary>Unpins a document for <paramref name="user" />. Unpinning something not pinned changes nothing.</summary>
    Task UnpinAsync(IUser user, Guid documentKey);

    /// <summary>Removes every user's pins on the given documents, for when they are deleted for good.</summary>
    Task RemovePinsForDocumentsAsync(IEnumerable<Guid> documentKeys);
}

/// <summary>The outcome of <see cref="IContentPinService.PinAsync" />.</summary>
public enum PinOperationStatus
{
    /// <summary>The document is pinned, now or already.</summary>
    Success,

    /// <summary>The key is not a document, or the document is in the recycle bin.</summary>
    NotFound,

    /// <summary>The user may not browse the document.</summary>
    Forbidden,

    /// <summary>The user already has <see cref="IContentPinService.MaxPins" /> pins.</summary>
    LimitReached,
}
