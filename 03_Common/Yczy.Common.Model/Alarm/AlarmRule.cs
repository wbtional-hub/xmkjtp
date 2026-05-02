using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_AlarmRule", DisableSyncStructure = true)]
    public class AlarmRule : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public string AlarmRuleName
        { get; set; }

        public string AlarmType
        { get; set; }

        public string Description
        { get; set; }

        public string LimitType
        { get; set; }

        public double? LevelOneUpperLimit
        { get; set; }
        public double? LevelTwoUpperLimit
        { get; set; }
        public double? LevelThreeUpperLimit
        { get; set; }
        public double? LevelThreeLowerLimit
        { get; set; }
        public double? LevelTwoLowerLimit
        { get; set; }
        public double? LevelOneLowerLimit
        { get; set; }

        /// <summary>
        /// 通知间隔分钟
        /// </summary>
        public int NotificationIntervalMinutes
        { get; set; }
        public int? SerialNumber
        { get; set; }
        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }
        /// <summary>
        /// 是否启用报警处理
        /// </summary>
        public bool EnableAlarmProcess
        { get; set; }
    }
}
