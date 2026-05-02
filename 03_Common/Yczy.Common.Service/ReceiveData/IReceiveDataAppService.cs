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
    /// 接收数据
    /// </summary>
    public interface IReceiveDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 接收旋思厂家数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        [DontWrapResult]
        Result ReceiveXuansiData([FromBody]XuansiCreateDto dto);
    }
}
