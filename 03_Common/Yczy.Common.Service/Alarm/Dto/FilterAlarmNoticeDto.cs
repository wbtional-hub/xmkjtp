using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警通知过滤
    /// </summary>
    public class FilterAlarmNoticeDto : PagedAndSortedResultRequestDto
    {
        public long? StationId
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }

        public string AlarmType
        { get; set; }

        public string AlarmLevel
        { get; set; }

        public bool? IsConfirmed
        { get; set; }
    }
}
