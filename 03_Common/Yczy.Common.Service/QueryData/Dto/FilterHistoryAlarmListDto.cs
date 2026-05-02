using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤历史报警记录dto
    /// </summary>
    public class FilterHistoryAlarmListDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 场站id
        /// </summary>
        public string StationId
        { get; set; }

        /// <summary>
        /// 传感器id
        /// </summary>
        public string ParameterId
        { get; set; }

        /// <summary>
        /// 开始时间
        /// </summary>
        public DateTime? StartTime
        { get; set; }

        /// <summary>
        /// 结束时间
        /// </summary>
        public DateTime? EndTime
        { get; set; }

        /// <summary>
        /// 报警级别
        /// </summary>
        public string AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警类型
        /// </summary>
        public string AlarmType
        { get; set; }

    }
}
