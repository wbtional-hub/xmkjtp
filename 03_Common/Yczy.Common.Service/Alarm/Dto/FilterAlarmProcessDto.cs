using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterAlarmProcessDto : PagedAndSortedResultRequestDto
    {
        public List<long> StationIdList
        { get; set; }

        public long? StationId
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }

        public string AlarmType
        { get; set; }

        public int? AlarmLevel
        { get; set; }

        public List<int> AlarmLevelArray
        { get; set; }


        public string CurrentStatus
        { get; set; }

        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        /// <summary>
        /// 处理措施
        /// </summary>
        public string Measures
        { get; set; }
    }
}
