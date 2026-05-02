using Abp.Domain.Entities;
using AutoMapper;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_Sensor")]
    public class Sensor : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long GroupId
        { get; set; }

        [Navigate(nameof(GroupId))]
        public virtual GroupInfo Group
        { get; set; }

        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string GroupName
        {
            get
            {
                return Group?.GroupName;
            }
        }

        public long? AlarmRuleId
        { get; set; }


        [Navigate(nameof(AlarmRuleId))]
        public virtual AlarmRule AlarmRule
        { get; set; }

        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string AlarmRuleName
        {
            get
            {
                return AlarmRule?.AlarmRuleName;
            }
        }

        /// <summary>
        /// 恒值报警规则Id
        /// </summary>
        public long? ConstantValueAlarmRuleId
        { get; set; }

        [Navigate(nameof(ConstantValueAlarmRuleId))]
        public ConstantValueAlarmRule ConstantValueAlarmRule
        { get; set; }

        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string ConstantValueAlarmRuleName
        {
            get
            {
                return ConstantValueAlarmRule?.AlarmRuleName;
            }
        }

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

        /// <summary>
        /// 数据精度
        /// </summary>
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

        [Navigate(nameof(Id))]
        public virtual RealtimeData RealtimeData
        { get; set; }

        /// <summary>
        /// 监测值
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public double? Value
        {
            get
            {
                return RealtimeData?.Value;
            }
        }

        [IgnoreMap]
        [Column(IsIgnore = true)]
        public DateTime? Time
        {
            get
            {
                return RealtimeData?.Time;
            }
        }
    }
}
