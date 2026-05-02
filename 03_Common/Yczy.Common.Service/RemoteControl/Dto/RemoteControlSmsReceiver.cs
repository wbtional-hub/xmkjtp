using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 短信验证人
    /// </summary>
    public class RemoteControlSmsReceiver
    {
        public long Id
        { get; set; }

        public string Name
        { get; set; }

        public string Phone
        { get; set; }
    }
}
