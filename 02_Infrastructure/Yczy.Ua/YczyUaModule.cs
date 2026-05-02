using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Modules;
using Abp.Runtime.Session;
using Abp.Configuration.Startup;
using Abp.Dependency;
using System.Reflection;

namespace Yczy.Ua
{
    public class YczyUaModule : AbpModule
    {
        /// <summary>
        /// 预初始化
        /// </summary>
        public override void PreInitialize()
        {
            UaClient.Init();
            //Configuration.ReplaceService<IAbpSession, ClaimsAbpSession>(DependencyLifeStyle.Singleton);
        }

        /// <summary>
        /// 初始化
        /// </summary>
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());
        }
    }
}
