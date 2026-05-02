using Abp.Web;
using Abp.Castle.Logging.Log4Net;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Http;
using System.Web.Mvc;
using System.Web.Optimization;
using System.Web.Routing;
using Castle.Facilities.Logging;
using System.Text;
using System.IO;
using Newtonsoft.Json;
using Abp.Web.Models;
using Yczy.Core;
using System.Configuration;

namespace Yczy.WebApp
{
    public class WebApiApplication : AbpWebApplication<YczyWebAppModule>
    {
        static readonly string[] _whiteList = new string[] {
            "login.html",
            "register.html",
            "404.html",
            "pages/flow.html",
            "pages/flowtwo.html",
            "pages/flowquerydata.html",
            "pages/processchart.html",
            "pages/processchartdetail.html",
            "pages/stationrealtimedata.html",
            "pages/querydata.html",
            "pages/alarmlist.html",
            "pages/alarmrulelist.html",
            "pages/alarmruleedit.html",
            "api/base/getcaptcha",
            "api/base/login",
            "api/base/logout",
            "api/base/islogin",
            "api/base/register",
            "api/base/jumpto",
            "api/services/common/publicinquiry/getfacilitybycode",
            "api/services/common/sharing/getstationlist",
            "api/services/common/sharing/getrealtimedatalist",
            "api/services/common/sharing/getallhistorydatalist",
            "api/services/common/sharing/gethistorydatalist",
            "api/file/publicpostfile",
            "api/file/publicgetfile",
            "api/file/publicdeletefile"
        };

        const string PUBLIC_QUERY_API = "api/services/common/";

        /// <summary>
        /// 大屏路径
        /// </summary>
        const string LARGE_SCREEN = "largescreen/";

        /// <summary>
        /// 授权的Host
        /// </summary>
        private readonly List<string> _authorizedHost = ConfigurationManager.AppSettings["AuthorizedHost"].Split(',').ToList();

        /// <summary>
        /// 大屏资源
        /// </summary>
        const string ASSETS = "assets/";

        protected override void Application_Start(object sender, EventArgs e)
        {
            SqlServerTypes.Utilities.LoadNativeAssemblies(Server.MapPath("~/bin"));

            AbpBootstrapper.IocManager.IocContainer.AddFacility<LoggingFacility>(
                f => f.UseAbpLog4Net().WithConfig(Server.MapPath("log4net.config"))
            );
            base.Application_Start(sender, e);
            CustomInit();
        }

        /// <summary>
        /// 自定义初始化
        /// </summary>
        private void CustomInit()
        {
            JsonSerializerSettings setting = new JsonSerializerSettings();
            setting.Converters.Add(new BigIntJsonConverter());
            setting.Converters.Add(new NullableBigIntJsonConverter());
            setting.Converters.Add(new FloatingPointJsonConverter());
            setting.DateFormatHandling = DateFormatHandling.MicrosoftDateFormat;
            setting.DateFormatString = "yyyy-MM-dd HH:mm:ss";
            //设置JsonConvert的DefaultSettings
            JsonConvert.DefaultSettings = new Func<JsonSerializerSettings>(() =>
            {
                return setting;
            });
            //设置asp.net全局配置的SerializerSettings
            GlobalConfiguration.Configuration.Formatters.JsonFormatter.SerializerSettings = setting;
            InitIM();
        }

        /// <summary>
        /// 认证请求
        /// </summary>
        /// <param name="sender"></param>
        /// <param name="e"></param>
        protected override void Application_AuthenticateRequest(object sender, EventArgs e)
        {
            HttpApplication app = (HttpApplication)sender;
            string appPath = app.Request.ApplicationPath.ToLower();
            string path = app.Request.Path.ToLower();

            //根路径
            if (string.Format("{0}/", appPath) == path)
            {
                return;
            }

            //移除应用程序根路径
            if (appPath.Length > 1)
            {
                path = path.Substring(appPath.Length + 1);
            }
            else
            {
                path = path.Substring(1);
            }
            if (path.StartsWith("h5/") || path.StartsWith(LARGE_SCREEN) || path.StartsWith(ASSETS)
                || path.StartsWith("api/receiver/")
                || path.StartsWith("api/services/common/receivedata/")
                || path.StartsWith("api/services/common/visitorregistration/")
                || path.StartsWith("api/services/common/iot/"))
            {
                return;
            }

            //授权Host免登录验证
            if (_authorizedHost.Contains(app.Request.Headers["Host"]))
            {
                return;
            }


            //免登使用
            /*
            if (path.StartsWith(PUBLIC_QUERY_API))
            {
                return;
            }
            */
            //白名单
            if (_whiteList.Contains(path))
            {
                return;
            }
            //黑名单
            //if (_blackList.Contains(path))
            //{
            //}
            //检查api
            if (path.StartsWith("api/"))
            {
                AuthManager.TrySetUserInfo(app.Context);
                //CustomFormsPrincipal<UserInfo>.TrySetUserInfo(app.Context);
                if (app.Context.User == null || !app.Context.User.Identity.IsAuthenticated)
                {
                    app.Context.Response.ContentEncoding = Encoding.UTF8;
                    app.Context.Response.ContentType = "application/json";
                    AjaxResponse result = new AjaxResponse(new ErrorInfo(401, "未授权: 登录失败"));
                    result.Success = false;
                    app.Context.Response.Write(JsonConvert.SerializeObject(result));
                    app.Context.Response.End();
                }
            }
            else
            {
                //检查html
                string ext = Path.GetExtension(path);
                if (!string.IsNullOrWhiteSpace(ext) && ext == ".html")
                {
                    AuthManager.TrySetUserInfo(app.Context);
                    //CustomFormsPrincipal<UserInfo>.TrySetUserInfo(app.Context);
                    if (app.Context.User == null || !app.Context.User.Identity.IsAuthenticated)
                    {
                        app.Context.Response.Redirect(string.Format("~/Login.html?from={0}", HttpUtility.UrlEncode(path, Encoding.UTF8)));
                    }
                }
            }
        }

        /// <summary>
        /// 将HTTP标头发送到客户端之前发生
        /// </summary>
        /// <param name="sender"></param>
        /// <param name="e"></param>
        protected void Application_PreSendRequestHeaders(object sender, EventArgs e)
        {
            HttpApplication app = (HttpApplication)sender;
            if (app.Response != null && app.Response.Headers != null)
            {
                if (app.Response.Headers.AllKeys.Contains("Server"))
                {
                    app.Response.Headers.Remove("Server");
                }
            }
        }

        /// <summary>
        /// 开始请求
        /// </summary>
        /// <param name="sender"></param>
        /// <param name="e"></param>
        protected override void Application_BeginRequest(object sender, EventArgs e)
        {
            HttpApplication app = (HttpApplication)sender;
            string appPath = app.Request.ApplicationPath.ToLower();
            string path = app.Request.Path.ToLower();

            //根路径
            if (string.Format("{0}/", appPath) == path)
            {
                return;
            }

            //移除应用程序根路径
            if (appPath.Length > 1)
            {
                path = path.Substring(appPath.Length + 1);
            }
            else
            {
                path = path.Substring(1);
            }

            //api的响应Header加上允许跨域属性
            if (path.StartsWith("api/"))
            {
                app.Response.AddHeader("Access-Control-Allow-Credentials", "true");//支持带Cookie跨域请求
                string origin = app.Context.Request.Headers["Origin"];
                string referer = app.Context.Request.Headers["Referer"];
                if (!string.IsNullOrWhiteSpace(origin))
                {
                    app.Response.AddHeader("Access-Control-Allow-Origin", origin);
                }
                else if (!string.IsNullOrWhiteSpace(referer))
                {
                    app.Response.AddHeader("Access-Control-Allow-Origin", referer);
                }
                else
                {
                    app.Response.AddHeader("Access-Control-Allow-Origin", "*");
                }
                app.Response.AddHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
                app.Response.AddHeader("Access-Control-Allow-Headers", "Content-Type,X-Requested-With,Token");
                app.Response.AddHeader("Access-Control-Request-Methods", "GET,POST,PUT,DELETE,OPTIONS");
                app.Response.AddHeader("Access-Control-Expose-Headers", "Token");
            }
            //统一处理跨域的OPTIONS请求
            if (app.Request.HttpMethod == "OPTIONS")
            {
                app.Response.StatusCode = 202;
                app.Response.End();
            }
        }


        private void InitIM()
        {
            string connectionString = ConfigurationManager.AppSettings["FreeRedis"];
            string imServer = ConfigurationManager.AppSettings["ImServer"];
            if (!string.IsNullOrWhiteSpace(connectionString) && !string.IsNullOrWhiteSpace(imServer))
            {
                ImHelper.Initialization(new ImClientOptions
                {
                    Redis = new FreeRedis.RedisClient(ConfigurationManager.AppSettings["FreeRedis"]),
                    Servers = new[] { imServer }
                });
            }
        }
    }
}
