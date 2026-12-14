using Our.Umbraco.ContentDashboard.Services;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Notifications;

namespace Our.Umbraco.ContentDashboard.NotificationHandlers;

/// <summary>
///     Removes every user's pins on a document once it is deleted for good, including when the recycle bin
///     is emptied. A page that is only moved to the recycle bin keeps its pins - they are hidden while it is
///     trashed, and come back if it is restored.
/// </summary>
public sealed class ContentDeletedPinCleanupHandler : INotificationAsyncHandler<ContentDeletedNotification>
{
    private readonly IContentPinService _contentPinService;

    public ContentDeletedPinCleanupHandler(IContentPinService contentPinService) =>
        _contentPinService = contentPinService;

    public Task HandleAsync(ContentDeletedNotification notification, CancellationToken cancellationToken) =>
        _contentPinService.RemovePinsForDocumentsAsync(notification.DeletedEntities.Select(document => document.Key));
}
