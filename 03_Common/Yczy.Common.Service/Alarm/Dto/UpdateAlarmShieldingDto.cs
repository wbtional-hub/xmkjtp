using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新报警屏蔽 Dto（仅解除相关字段）
    /// </summary>
    [AutoMapTo(typeof(AlarmShielding))]
    public class UpdateAlarmShieldingDto : EntityDto<long>
    {
        /// <summary>
        /// 解除事由（可空）
        /// </summary>
        public string UnshieldReason
        { get; set; }

        /// <summary>
        /// 撤销人
        /// </summary>
        public string UnshieldSubmitter
        { get; set; }
    }
}
