using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;
using Our.Umbraco.ContentDashboard.NotificationHandlers;
using Our.Umbraco.ContentDashboard.Services;
using Swashbuckle.AspNetCore.SwaggerGen;
using Umbraco.Cms.Api.Common.OpenApi;
using Umbraco.Cms.Api.Management.OpenApi;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Notifications;

namespace Our.Umbraco.ContentDashboard.Composers;

public class ContentDashboardApiComposer : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        builder.Services.AddScoped<IContentOwnershipService, ContentOwnershipService>();
        builder.Services.AddScoped<IContentPinService, ContentPinService>();
        builder.AddNotificationAsyncHandler<ContentDeletedNotification, ContentDeletedPinCleanupHandler>();

        builder.Services.AddSingleton<IOperationIdHandler, ContentDashboardOperationIdHandler>();

        // Umbraco 17 generates OpenAPI with Swashbuckle; the document is served at
        // /umbraco/swagger/contentdashboard/swagger.json. See
        // https://docs.umbraco.com/umbraco-cms/17.latest/tutorials/creating-a-backoffice-api
        builder.Services.Configure<SwaggerGenOptions>(options =>
        {
            options.SwaggerDoc(Constants.ApiName, new OpenApiInfo
            {
                Title = "Content Dashboard Backoffice API",
                Version = "1.0",
            });

            options.OperationFilter<ContentDashboardOperationSecurityFilter>();
        });
    }

    /// <summary>Marks every operation in this package's document as requiring backoffice authentication.</summary>
    public class ContentDashboardOperationSecurityFilter : BackOfficeSecurityRequirementsOperationFilterBase
    {
        protected override string ApiName => Constants.ApiName;
    }

    /// <summary>
    ///     Names operations HTTP method + route below the version segment, with a route parameter as
    ///     <c>By</c> + its name: <c>GetOwners</c>, <c>PostTransferAll</c>, <c>PutPinsByDocumentId</c>. The
    ///     generated TypeScript client's function names (<c>getOwners</c>, <c>putPinsByDocumentId</c>) are
    ///     derived from these. The Umbraco 18 and 19 lines get the same names from their own OpenAPI
    ///     generator, so the client stays identical across the lines.
    /// </summary>
    public class ContentDashboardOperationIdHandler : OperationIdHandler
    {
        public ContentDashboardOperationIdHandler(IOptions<ApiVersioningOptions> apiVersioningOptions)
            : base(apiVersioningOptions)
        {
        }

        protected override bool CanHandle(
            ApiDescription apiDescription,
            ControllerActionDescriptor controllerActionDescriptor)
            => controllerActionDescriptor.ControllerTypeInfo.Namespace?.StartsWith(
                "Our.Umbraco.ContentDashboard.Controllers",
                StringComparison.Ordinal) is true;

        public override string Handle(ApiDescription apiDescription)
        {
            string method = apiDescription.HttpMethod ?? "Get";
            string name = Pascal(method.ToLowerInvariant());

            // "umbraco/contentdashboard/api/v1/pins/{documentId}" -> "pins", "{documentId}".
            string[] segments = (apiDescription.RelativePath ?? string.Empty)
                .Split('?')[0]
                .Split('/', StringSplitOptions.RemoveEmptyEntries);
            int version = Array.FindIndex(segments, s => s.Length > 1 && s[0] == 'v' && (char.IsDigit(s[1]) || s[1] == '{'));
            foreach (string segment in segments.Skip(version + 1))
            {
                name += segment.StartsWith('{')
                    ? "By" + Pascal(segment.Trim('{', '}').Split(':')[0])
                    : Pascal(segment);
            }

            return name;
        }

        private static string Pascal(string value)
            => string.Concat(value
                .Split('-', StringSplitOptions.RemoveEmptyEntries)
                .Select(part => char.ToUpperInvariant(part[0]) + part[1..]));
    }
}
