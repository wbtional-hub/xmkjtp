using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_AlarmReceiver")]
    public class AlarmReceiver : AuditedEntity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long? UserId
        { get; set; }

        public string RealName
        { get; set; }

        public string Phone
        { get; set; }

        public string Unit
        { get; set; }

        public bool IsEnabled
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public string Remark
        { get; set; }
    }
}
