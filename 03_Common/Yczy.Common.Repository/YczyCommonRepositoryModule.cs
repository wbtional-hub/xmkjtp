using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Modules;
using System.Reflection;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    [DependsOn(typeof(YczyCommonModelModule))]
    public class YczyCommonRepositoryModule : AbpModule
    {
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());
        }
    }
}
