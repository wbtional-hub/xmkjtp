using Abp.Application.Services;
using Abp.Dependency;
using Abp.Web.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 补发数据
    /// </summary>
    public interface IReissueDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 补发
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        [DontWrapResult]
        Result Reissue(RequestedReissueDto dto);
    }
}
