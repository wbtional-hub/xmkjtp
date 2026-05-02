using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新参考限值
    /// </summary>
    public class UpdateReferenceLimitDto : EntityDto<long>
    {
        /// <summary>
        /// 参考上限
        /// </summary>
        public double? ReferenceUpperLimit
        { get; set; }

        /// <summary>
        /// 参考下限
        /// </summary>
        public double? ReferenceLowerLimit
        { get; set; }
    }
}
