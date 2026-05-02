using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 报警通知
    /// </summary>
    [Table(Name = "Biz_AlarmNotice", DisableSyncStructure = true)]
    public class AlarmNotice : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long StationId
        { get; set; }

        public long StructureId
        { get; set; }

        public long ParameterId
        { get; set; }

        /// <summary>
        /// 场站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string StructureName
        { get; set; }

        /// <summary>
        /// 位号名称
        /// </summary>
        public string ParameterName
        { get; set; }

        /// <summary>
        /// 位号值
        /// </summary>
        public double? ParameterValue
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string ParameterUnit
        { get; set; }

        /// <summary>
        /// 参考值
        /// </summary>
        public double? ReferenceValue
        { get; set; }

        public DateTime Time
        { get; set; }

        public string AlarmType
        { get; set; }

        public string AlarmLevel
        { get; set; }

        /// <summary>
        /// 标题，一级超下限报警
        /// </summary>
        public string Title
        { get; set; }

        public string Content
        { get; set; }

        public int NotificationIntervalMinutes
        { get; set; }

        public DateTime CreateTime
        { get; set; }

        public bool IsConfirmed
        { get; set; }

        public DateTime? ConfirmedTime
        { get; set; }

        public long? ConfirmedUserId
        { get; set; }

        [Navigate(nameof(ConfirmedUserId))]
        public User ConfirmedUser
        { get; set; }

        /// <summary>
        /// 确认用户人名字
        /// </summary>
        [Column(IsIgnore = true)]
        public string ConfirmedRealName
        {
            get
            {
                return ConfirmedUser?.RealName;
            }
        }
    }
}
