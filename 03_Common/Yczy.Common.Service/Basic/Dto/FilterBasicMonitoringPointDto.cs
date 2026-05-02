using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤
    /// </summary>
    public class FilterBasicMonitoringPointDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        public long? StationId
        { get; set; }

        public string TypeName
        { get; set; }

        public bool? IsEnabled
        { get; set; }

        /// <summary>
        /// 排序
        /// </summary>
        public string Sorting
        { get; set; }
    }
}
