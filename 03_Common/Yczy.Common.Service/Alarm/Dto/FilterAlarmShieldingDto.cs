using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警屏蔽列表过滤条件
    /// </summary>
    public class FilterAlarmShieldingDto : PagedAndSortedResultRequestDto
    {
        public List<long> StationIdList
        { get; set; }

        public long? StationId
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }

        public string ShieldingReason
        { get; set; }

        public string ShieldingSubmitter
        { get; set; }
    }
}
