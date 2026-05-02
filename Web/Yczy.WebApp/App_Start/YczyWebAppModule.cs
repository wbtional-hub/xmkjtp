using Abp.Configuration.Startup;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using Abp.Modules;
using Abp.Runtime.Session;
using Abp.Web.Mvc;
using Castle.MicroKernel.Registration;
using FreeSql.Aop;
using System;
using System.Configuration;
using System.Reflection;
using System.Web.Mvc;
using System.Web.Optimization;
using System.Web.Routing;
using Yczy.Common.Repository;
using Yczy.Common.Service;
using Yczy.Common.WebApi;
using Yczy.Core;
using Yczy.Mqtt;
using Yczy.Sms;

namespace Yczy.WebApp
{
    [DependsOn(
        typeof(YczyCoreModule),
        typeof(YczySmsModule),
        typeof(YczyMqttModule),
        typeof(YczyCommonRepositoryModule),
        typeof(YczyCommonServiceModule),
        typeof(YczyCommonWebApiModule),
        typeof(AbpWebMvcModule))]
    public class YczyWebAppModule : AbpModule
    {
        public override void PreInitialize()
        {
            Configuration.Modules.AbpWeb().AntiForgery.IsEnabled = false;
            Configuration.Auditing.IsEnabled = false;
        }

        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());

            //IocManager.IocContainer.Register(
            //    Component
            //        .For<IAuthenticationManager>()
            //        .UsingFactoryMethod(() => HttpContext.Current.GetOwinContext().Authentication)
            //        .LifestyleTransient()
            //);

            //注册IFreeSql为单例
            IocManager.IocContainer.Register(
                Component.For<IFreeSql>().UsingFactoryMethod(() =>
                    {
                        IFreeSql freeSql = new FreeSql.FreeSqlBuilder()
                            .UseConnectionString(FreeSql.DataType.SqlServer, ConfigurationManager.ConnectionStrings["Default"].ToString())
                            .UseAutoSyncStructure(false) //自动迁移实体的结构到数据库
                            .Build();

                        freeSql.GlobalFilter.Apply<ISoftDelete>("SoftDelete", a => a.IsDeleted == false);

                        freeSql.Aop.AuditValue += (s, e) =>
                        {
                            if (e.AuditValueType == AuditValueType.Insert)
                            {
                                //新增
                                if (e.Property.Name == "Id"
                                    && e.Value.ToString() == "0"
                                    && typeof(IEntity<long>).IsAssignableFrom(e.Property.DeclaringType))
                                {
                                    e.Value = IocManager.Resolve<ISnowflakeId>().NewId();
                                }
                                if (e.Property.Name == "CreatorUserId"
                                    && e.Value == null
                                    && typeof(ICreationAudited).IsAssignableFrom(e.Property.DeclaringType))
                                {
                                    e.Value = IocManager.Resolve<IAbpSession>().UserId;
                                }
                                if (e.Property.Name == "CreationTime"
                                    && (DateTime)e.Value == default(DateTime)
                                    && typeof(ICreationAudited).IsAssignableFrom(e.Property.DeclaringType))
                                {
                                    e.Value = DateTime.Now;
                                }
                            }
                            else if (e.AuditValueType == AuditValueType.Update)
                            {
                                //修改
                                if (e.Property.Name == "LastModifierUserId"
                                    && typeof(IAudited).IsAssignableFrom(e.Property.DeclaringType))
                                {
                                    e.Value = IocManager.Resolve<IAbpSession>().UserId;
                                }
                                if (e.Property.Name == "LastModificationTime"
                                    && typeof(IAudited).IsAssignableFrom(e.Property.DeclaringType))
                                {
                                    e.Value = DateTime.Now;
                                }
                            }
                        };
                        return freeSql;
                    }
                 ).LifestyleSingleton()
            ); ;

            AreaRegistration.RegisterAllAreas();
            RouteConfig.RegisterRoutes(RouteTable.Routes);
            BundleConfig.RegisterBundles(BundleTable.Bundles);
        }

        public override void PostInitialize()
        {
            UrlManager.Instance.Init();
        }
    }
}