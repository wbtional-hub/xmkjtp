using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;

namespace Yczy.Common.Service
{

    /// <summary>
    /// 同步数据服务2
    /// </summary>
    public interface ISyncCacheDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 同步到缓存2
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        bool SyncToCache();
    }
}
