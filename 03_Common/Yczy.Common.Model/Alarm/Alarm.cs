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
    /// <summary>
    /// 报警
    /// </summary>
    [Table(Name = "Biz_Alarm", DisableSyncStructure = true)]
    public class Alarm : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long StationId
        { get; set; }

        /// <summary>
        /// 站点
        /// </summary>
        [Navigate(nameof(StationId))]
        public virtual Station Station
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                return Station?.StationName;
            }
        }

        public long GroupId
        { get; set; }

        /// <summary>
        /// 分组
        /// </summary>
        [Navigate(nameof(GroupId))]
        public virtual GroupInfo Group
        { get; set; }

        /// <summary>
        /// 分组名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string GroupName
        {
            get
            {
                return Group?.GroupName;
            }
        }

        public long SensorId
        { get; set; }

        /// <summary>
        /// 传感器
        /// </summary>
        [Navigate(nameof(SensorId))]
        public virtual Sensor Sensor
        { get; set; }


        /// <summary>
        /// 传感器名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string SensorName
        {
            get
            {
                return Sensor?.SensorName;
            }
        }

        /// <summary>
        /// 传感器单位
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string Unit
        {
            get
            {
                return Sensor?.Unit;
            }
        }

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
