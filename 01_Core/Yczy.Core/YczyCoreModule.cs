using Abp.Modules;
using Abp.Runtime.Session;
using Abp.Configuration.Startup;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    public class YczyCoreModule : AbpModule
    {
        /// <summary>
        /// 预初始化
        /// </summary>
        public override void PreInitialize()
        {
            //Configuration.ReplaceService<IAbpSession, ClaimsAbpSession>(DependencyLifeStyle.Singleton);
        }

        /// <summary>
        /// 初始化
        /// </summary>
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());
            CacheHelper.Instance.Init();
        }
    }
}
