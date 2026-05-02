using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 短信接收人记录
    /// </summary>
    [Table(Name = "Biz_SmsReceiver", DisableSyncStructure = true)]
    public class SmsReceiver
    {
        [Column(IsPrimary = true)]
        public long Id
        { get; set; }

        public long SmsRecordId
        { get; set; }

        public string ReceiverPhone
        { get; set; }

        public string Code
        { get; set; } = "0";

        public string Message
        { get; set; }

        public DateTime? SendTime
        { get; set; }
    }
}
