using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤水质和水量
    /// </summary>
    public class FilterWaterVolumeAndQualityDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 站点id
        /// </summary>
        public string StationId
        { get; set; }

        /// <summary>
        /// 时间级别，Daily、Monthly
        /// </summary>
        public string TimeLevel
        { get; set; }

        /// <summary>
        /// 开始时间
        /// </summary>
        public DateTime? StartTime
        { get; set; }

        /// <summary>
        /// 截止时间
        /// </summary>
        public DateTime? EndTime
        { get; set; }

        /// <summary>
        /// 包含开始时间
        /// </summary>
        public bool? IncludeStartTime
        { get; set; }

        /// <summary>
        /// 包含截止时间
        /// </summary>
        public bool? IncludeEndTime
        { get; set; }
    }
}
