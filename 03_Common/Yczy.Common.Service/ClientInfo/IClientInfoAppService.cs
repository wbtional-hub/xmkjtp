using Abp.Application.Services;
using Abp.Dependency;
using Abp.Web.Models;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 客户端信息
    /// </summary>
    public interface IClientInfoAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取客户端信息
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        JObject GetInfo();

    }
}
