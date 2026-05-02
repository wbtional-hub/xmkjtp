using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警屏蔽明细 Dto
    /// </summary>
    [AutoMapFrom(typeof(AlarmShielding))]
    public class AlarmShieldingDetailDto : AuditedEntityDto<long>
    {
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

        public bool HasNh3n
        { get; set; }

        public bool HasTp
        { get; set; }

        public bool HasTn
        { get; set; }

        public bool HasPh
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
        public string UnshieldReason
        { get; set; }

        /// <summary>
        /// 解除提交人（可空）
        /// </summary>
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
        public string UnshieldContent
        { get; set; }

        /// <summary>
        /// 状态：待屏蔽 / 屏蔽中 / 自动解除屏蔽 / 手动解除屏蔽
        /// </summary>
        public string Status
        { get; set; }
    }
}
