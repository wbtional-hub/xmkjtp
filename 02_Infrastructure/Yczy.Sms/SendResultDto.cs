using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Sms
{
    /// <summary>
    /// 发送结果Dto
    /// </summary>
    [Serializable]
    public class SendResultDto
    {
        public string RequestId
        { get; set; }

        public string Message
        { get; set; }

        public string Code
        { get; set; }

        public string BizId
        { get; set; }
    }
}
