using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_ReportData", DisableSyncStructure = true)]
    public class ReportData : Entity<long>
    {
        public long? StationId { get; set; }

        public long? ParameterId { get; set; }

        public long DataId { get; set; }

        public string ClientCode { get; set; }

        public string TagCode { get; set; }

        public double? TagValue { get; set; }

        public string TagText { get; set; }

        public DateTime CollectionTime { get; set; }

        public DateTime CreationTime { get; set; }

        /// <summary>
        /// 上报时间
        /// </summary>
        public DateTime ReportingTime
        { get; set; }

        /// <summary>
        /// 同步状态
        /// </summary>
        public int SyncStatus
        { get; set; }

        /// <summary>
        /// 同步时间
        /// </summary>
        public DateTime? SyncTime
        { get; set; }
    }
}
