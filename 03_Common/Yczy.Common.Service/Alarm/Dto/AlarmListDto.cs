using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    [AutoMapFrom(typeof(Alarm))]
    public class AlarmListDto : EntityDto<long>
    {
        public long StationId
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        public string StationName
        { get; set; }

        public long GroupId
        { get; set; }

        /// <summary>
        /// 分组名称
        /// </summary>
        public string GroupName
        { get; set; }

        public long SensorId
        { get; set; }

        /// <summary>
        /// 传感器名称
        /// </summary>
        public string SensorName
        { get; set; }

        /// <summary>
        /// 传感器单位
        /// </summary>
        public string Unit
        { get; set; }

        public double? Value
        { get; set; }

        public DateTime Time
        { get; set; }

        public long AlarmRuleId
        { get; set; }

        public string AlarmType
        { get; set; }

        public int AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        public double ReferenceValue
        { get; set; }
    }
}
