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
    /// 开门记录
    /// </summary>
    [Table(Name = "Biz_OpenDoorRecord", DisableSyncStructure = true)]
    public class OpenDoorRecord : Entity<long>
    {
        public string DataId
        { get; set; }

        public DateTime EventTime
        { get; set; }

        public int? EmpId
        { get; set; }

        public string EmpName
        { get; set; }

        public int DevId
        { get; set; }

        public string DevName
        { get; set; }

        public string EventType
        { get; set; }

        public string EventTypeName
        { get; set; }

        public string CaptureImageUrl
        { get; set; }
    }
}
