using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 消息明细
    /// </summary>
    public class MessageInfo
    {
        private static readonly DateTime _startTime = new DateTime(1970, 1, 1, 8, 0, 0);

        private static readonly string SENDER = Guid.Empty.ToString();

        private const string MESSAGE_TYPE = "chanmsg";

        private const string SENDER_NICK = "System";

        public MessageInfo(string _chan, Msg _msg)
        {
            chan = _chan;
            msg = _msg;
            time = Convert.ToInt64(DateTime.Now.Subtract(_startTime).TotalMilliseconds);
        }

        public string @type
        {
            get { return MESSAGE_TYPE; }
        }

        public string sender
        {
            get { return SENDER; }
        }

        public string senderNick
        {
            get { return SENDER_NICK; }
        }

        public string chan
        { get; set; }

        public long time
        { get; private set; }

        public Msg msg
        { get; set; }
    }
}
