using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤Dto
    /// </summary>
    public class FilterGeognameDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 标准名称
        /// </summary>
        public string StandardName
        { get; set; }

        /// <summary>
        /// 行政区划代码
        /// </summary>
        public string DivisionCode
        { get; set; }

        /// <summary>
        /// 类别代码
        /// </summary>
        public string CategoryCode
        { get; set; }

        /// <summary>
        /// 巡检任务Id
        /// </summary>
        public long? InspectionTaskId
        { get; set; }
    }
}
