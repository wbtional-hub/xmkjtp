using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterAlarmDto : PagedAndSortedResultRequestDto
    {
        public long? StationId
        { get; set; }

        public long? GroupId
        { get; set; }

        public long? SensorId
        { get; set; }

        public List<string> AlarmReasonList
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }
    }
}
