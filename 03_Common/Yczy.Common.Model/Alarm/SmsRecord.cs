using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 短信记录
    /// </summary>
    [Table(Name = "Biz_SmsRecord", DisableSyncStructure = true)]
    public class SmsRecord
    {
        [Column(IsPrimary = true)]
        public long Id
        { get; set; }

        public string SmsTemplateCode
        { get; set; }

        public long DataId
        { get; set; }

        public string Content
        { get; set; }

        public string ParamValue
        { get; set; }

        public DateTime SendTime
        { get; set; }

        public long SenderUserId
        { get; set; } = 0;
    }
}
