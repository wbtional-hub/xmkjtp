using Abp.Application.Services;
using Abp.Dependency;
using Abp.Reflection;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Web;
using System.Xml;
using System.Reflection;
using System.Text.RegularExpressions;

namespace Yczy.WebApp
{

    public sealed class UrlManager
    {
        private static readonly UrlManager instance = new UrlManager();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static UrlManager()
        {
        }

        private UrlManager()
        {
        }

        public static UrlManager Instance
        {
            get
            {
                return instance;
            }
        }

        public void Init()
        {
            InitWebApi();
            InitHtml();
        }

        /// <summary>
        /// 初始化
        /// </summary>
        public void InitWebApi()
        {
            StringBuilder content = new StringBuilder();
            IAssemblyFinder finder = IocManager.Instance.Resolve<IAssemblyFinder>();
            var allAssemblies = finder.GetAllAssemblies();
            allAssemblies.ForEach(x =>
            {
                var name = x.GetName().Name;
                if (name.EndsWith(".WebApi"))
                {
                    var typeList = x.GetTypes();
                    foreach (var typeItem in typeList)
                    {
                        if (typeof(Abp.WebApi.Controllers.AbpApiController).IsAssignableFrom(typeItem))
                        {

                        }
                    }
                }
                else if (name.EndsWith(".Service"))
                {
                    string xmlFile = x.Location.Replace(".dll", ".xml");
                    xmlFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "bin", Path.GetFileName(xmlFile));
                    XmlNodeList nodeList = null;
                    if (File.Exists(xmlFile))
                    {
                        XmlDocument doc = new XmlDocument();
                        doc.Load(xmlFile);
                        nodeList = doc.SelectNodes("//doc/members/member");
                    }

                    var typeList = x.GetTypes();
                    foreach (var typeItem in typeList)
                    {
                        if (typeItem.IsInterface && !typeItem.Name.StartsWith("IBaseAppService") && typeof(IApplicationService).IsAssignableFrom(typeItem))
                        {
                            string moduleName = typeItem.Namespace.Split('.')[1];
                            string typeName = typeItem.Name.Substring(1, typeItem.Name.Length - 11);

                            var methodList = typeItem.GetMethods();
                            foreach (var methodItem in methodList)
                            {
                                int a = methodItem.GetCustomAttributes<System.Web.Http.HttpGetAttribute>().Count();
                                int b = methodItem.GetCustomAttributes<System.Web.Http.HttpPostAttribute>().Count();
                                int c = methodItem.GetCustomAttributes<System.Web.Http.HttpOptionsAttribute>().Count();
                                var d = a + b + c;
                                if (d == 0)
                                {
                                    continue;
                                }

                                string remark = string.Empty;
                                if (nodeList != null)
                                {
                                    string xmlName = string.Format(@"M:{0}.{1}(", typeItem.FullName, methodItem.Name);
                                    foreach (XmlElement element in nodeList)
                                    {
                                        if (element.GetAttribute("name").StartsWith(xmlName))
                                        {
                                            remark = element.GetElementsByTagName("summary")[0].InnerText.Trim();
                                        }
                                    }
                                }

                                var methodName = methodItem.Name;
                                string url = string.Format("api/services/{0}/{1}/{2},{3}", moduleName, typeName, methodName, remark);
                                content.AppendLine(url);
                            }

                            //处理基类方法
                            var allInterfaces = typeItem.GetInterfaces();
                            foreach (Type currentInfterface in allInterfaces)
                            {
                                if (currentInfterface.IsGenericType && currentInfterface.Name.StartsWith("IBaseAppService"))
                                {
                                    content.AppendFormat("api/services/{0}/{1}/Create,创建", moduleName, typeName).AppendLine();
                                    content.AppendFormat("api/services/{0}/{1}/DeleteById,删除", moduleName, typeName).AppendLine();
                                    content.AppendFormat("api/services/{0}/{1}/GetByid,获取明细", moduleName, typeName).AppendLine();
                                    content.AppendFormat("api/services/{0}/{1}/GetList,获取列表", moduleName, typeName).AppendLine();
                                    content.AppendFormat("api/services/{0}/{1}/Update,更新", moduleName, typeName).AppendLine();
                                    break;
                                }
                            }
                        }
                    }
                }
            });
            string txtFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "WebApi.txt");
            File.WriteAllText(txtFile, content.ToString());
        }

        public void InitHtml()
        {
            string dir = "Pages/";
            string flag = @"\Pages\";

            string basePath = AppDomain.CurrentDomain.BaseDirectory;
            string pagesPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Pages");

            var pageList = Directory.GetFiles(basePath, "*.html").ToList();
            var listB = Directory.GetFiles(pagesPath, "*.html").ToList();
            pageList.AddRange(listB);

            StringBuilder content = new StringBuilder();
            Regex titleRegex = new Regex("<title>.*?</title>");
            foreach (string html in pageList)
            {
                string htmlContent = File.ReadAllText(html,Encoding.UTF8);
                string htmlTitle = string.Empty;
                var ret = titleRegex.Match(htmlContent);
                if (ret.Success)
                {
                    htmlTitle = ret.Groups[0].Value;
                    if (htmlTitle.Length > 15)
                    {
                        htmlTitle = htmlTitle.Substring(7, htmlTitle.Length-15);
                    }
                }
                string partString = html.Contains(flag) ? dir : string.Empty;
                string htmlFilename = partString + Path.GetFileName(html);
                
                content.AppendFormat("{0},{1}", htmlFilename, htmlTitle).AppendLine();
            }
            string txtFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Pages.txt");
            File.WriteAllText(txtFile, content.ToString());
        }
    }
}