using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 同步数据服务
    /// </summary>
    public interface ISyncDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 同步到缓存
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        bool SyncToCache();
    }
}
