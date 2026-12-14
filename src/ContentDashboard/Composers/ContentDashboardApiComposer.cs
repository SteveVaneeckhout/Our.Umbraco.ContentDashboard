using Microsoft.Extensions.DependencyInjection;
using Our.Umbraco.ContentDashboard.NotificationHandlers;
using Our.Umbraco.ContentDashboard.Services;
using Umbraco.Cms.Api.Common.OpenApi;
using Umbraco.Cms.Api.Management.OpenApi;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Notifications;
using UmbConstants = Umbraco.Cms.Core.Constants;

namespace Our.Umbraco.ContentDashboard.Composers;

public class ContentDashboardApiComposer : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        builder.Services.AddScoped<IContentOwnershipService, ContentOwnershipService>();
        builder.Services.AddScoped<IContentPinService, ContentPinService>();
        builder.AddNotificationAsyncHandler<ContentDeletedNotification, ContentDeletedPinCleanupHandler>();

        // See https://docs.umbraco.com/umbraco-cms/tutorials/creating-a-backoffice-api (and its sub-pages) for
        // guidance on customizing this document.
        builder.AddBackOfficeOpenApiDocument(
            Constants.ApiName,
            document => document
                .WithTitle("Content Dashboard Backoffice API")
                .WithBackOfficeAuthentication()
                .WithJsonOptions(UmbConstants.JsonOptionsNames.BackOffice)
                .ConfigureOpenApiOptions(options =>
                    options.AddDocumentTransformer((doc, _, _) =>
                    {
                        doc.Info.Version = "1.0";
                        // doc.Info.Contact = new OpenApiContact
                        // {
                        //     Name = "Some Developer",
                        //     Email = "you@company.com",
                        //     Url = new Uri("https://company.com")
                        // };
                        return Task.CompletedTask;
                    })));
    }
}
