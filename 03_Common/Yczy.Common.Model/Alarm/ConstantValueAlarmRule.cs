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
    /// 恒值报警规则
    /// </summary>
    [Table(Name = "Biz_ConstantValueAlarmRule")]
    public class ConstantValueAlarmRule : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 报警规则名称
        /// </summary>
        public string AlarmRuleName
        { get; set; }

        /// <summary>
        /// 报警类型，手机短信、微信
        /// </summary>
        public string AlarmType
        { get; set; }

        /// <summary>
        /// 时长(分钟)
        /// </summary>
        public int Duration
        { get; set; }

        /// <summary>
        /// 最小记录数
        /// </summary>
        public int MinRecordNumber
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }

        /// <summary>
        /// 描述
        /// </summary>
        public string Description
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }
    }
}
