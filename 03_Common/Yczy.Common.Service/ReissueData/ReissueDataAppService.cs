using Abp.Application.Services;
using Abp.Web.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 补发数据
    /// </summary>
    public class ReissueDataAppService : ApplicationService, IReissueDataAppService
    {
        /// <summary>
        /// 补发
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public Result Reissue(RequestedReissueDto dto)
        {
            return new Result(true, "操作成功");
        }
    }
}
