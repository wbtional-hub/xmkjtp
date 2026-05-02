using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_RealtimeData")]
    public class RealtimeData : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long GroupId
        { get; set; }

        public  string SensorCode
        { get; set; }

        public double? Value
        { get; set; }

        public DateTime Time
        { get; set; }

        public string AlarmType
        { get; set; }

        public int? AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        public double? ReferenceValue
        { get; set; }
    }
}
