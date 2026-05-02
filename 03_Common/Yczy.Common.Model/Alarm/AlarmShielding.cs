using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using System;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 报警屏蔽
    /// </summary>
    [Table(Name = "Biz_AlarmShielding", DisableSyncStructure = true)]
    public class AlarmShielding : AuditedEntity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public DateTime ShieldingStartTime
        { get; set; }

        public DateTime ShieldingEndTime
        { get; set; }

        public bool HasCod
        { get; set; }

        public long? CodId
        { get; set; }

        public bool HasNh3n
        { get; set; }

        public long? Nh3nId
        { get; set; }

        public bool HasTp
        { get; set; }

        public long? TpId
        { get; set; }

        public bool HasTn
        { get; set; }

        public long? TnId
        { get; set; }

        public bool HasPh
        { get; set; }

        public long? PhId
        { get; set; }

        public string ShieldingReason
        { get; set; }

        public string ShieldingSubmitter
        { get; set; }

        public DateTime ShieldingSubmitTime
        { get; set; }

        public string ShieldingContent
        { get; set; }

        /// <summary>
        /// 解除事由（可空）
        /// </summary>
        [Column(IsNullable = true)]
        public string UnshieldReason
        { get; set; }

        /// <summary>
        /// 解除提交人（可空）
        /// </summary>
        [Column(IsNullable = true)]
        public string UnshieldSubmitter
        { get; set; }

        /// <summary>
        /// 解除提交时间（可空）
        /// </summary>
        public DateTime? UnshieldSubmitTime
        { get; set; }

        /// <summary>
        /// 解除短信（可空）
        /// </summary>
        [Column(IsNullable = true)]
        public string UnshieldContent
        { get; set; }

        /// <summary>
        /// 状态（根据解除时间与屏蔽时段动态计算，不映射数据库）
        /// </summary>
        [Column(IsIgnore = true)]
        public string Status
        {
            get
            {
                if (UnshieldSubmitTime.HasValue)
                {
                    return "已解除";
                }
                DateTime now = DateTime.Now;
                if (now < ShieldingStartTime)
                {
                    return "待生效";
                }
                if (now > ShieldingEndTime)
                {
                    return "已过期";
                }
                return "屏蔽中";
            }
        }
    }
}
