using Abp.AutoMapper;
using System;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建报警屏蔽 Dto（不含解除相关字段）
    /// </summary>
    [AutoMapTo(typeof(AlarmShielding))]
    public class CreateAlarmShieldingDto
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
    }
}
