using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_BasicOperationRecord", DisableSyncStructure = true)]
    public class BasicOperationRecord : Entity<long>
    {
        public long ParameterOperationId
        { get; set; }

        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public string DeviceName
        { get; set; }

        public string OperationName
        { get; set; }

        public string Reason
        { get; set; }

        public DateTime CreationTime
        { get; set; }

        public long? CreatorUserId
        { get; set; }

        public string CreatorRealName
        { get; set; }
    }
}
