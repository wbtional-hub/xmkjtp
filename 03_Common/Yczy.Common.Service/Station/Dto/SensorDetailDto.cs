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
    [AutoMapFrom(typeof(Sensor))]
    public class SensorDetailDto : EntityDto<long>
    {
        public long GroupId
        { get; set; }

        public string GroupName
        { get; set; }

        public long? AlarmRuleId
        { get; set; }

        public string AlarmRuleName
        { get; set; }

        /// <summary>
        /// 恒值报警规则Id
        /// </summary>
        public long? ConstantValueAlarmRuleId
        { get; set; }

        public string ConstantValueAlarmRuleName
        { get; set; }

        public string SensorName
        { get; set; }

        public string SensorCode
        { get; set; }

        /// <summary>
        /// 启用报警
        /// </summary>
        public bool EnableAlarm
        { get; set; }

        /// <summary>
        /// 数据类型，开关量，模拟量，累积量
        /// </summary>
        public string DataType
        { get; set; }

        public int? DataPrecision
        { get; set; }

        public double? ReferenceUpperLimit
        { get; set; }

        public double? ReferenceLowerLimit
        { get; set; }

        public string Unit
        { get; set; }

        public string ChineseUnit
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public bool IsDisplay
        { get; set; }
    }
}
