using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class RealtimeAlarmListDto
    {
        public long Id
        { get; set; }

        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public long GroupId
        { get; set; }

        public string GroupName
        { get; set; }

        public string SensorCode
        { get; set; }

        public string SensorName
        { get; set; }

        public double? Value
        { get; set; }

        public DateTime Time
        { get; set; }

        public string AlarmType
        { get; set; }

        public int? AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        public double? ReferenceValue
        { get; set; }

        public string Unit
        { get; set; }
    }
}
