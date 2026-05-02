using Common.Logging;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace SmsSender
{
    public class Sender
    {
        #region 单例模式

        private static readonly Sender instance = new Sender();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static Sender()
        {
        }

        private Sender()
        {
        }

        public static Sender Instance
        {
            get
            {
                return instance;
            }
        }

        #endregion

        private const int CONNECT_TIMEOUT = 5000;

        private const string CONTENT_TEMPLATE = "86{0}:0:{1}";

        private const string SUCCESS_VALUE = "SMS_SEND_SUCESS\r\n\0\0";

        private readonly ILog _logger = LogManager.GetLogger(string.Empty);

        private readonly Encoding _defualtEncoding = Encoding.GetEncoding(ConfigurationManager.AppSettings["EncodingName"]);

        private readonly IPEndPoint _point = new IPEndPoint(IPAddress.Parse(ConfigurationManager.AppSettings["TcpServer"]), int.Parse(ConfigurationManager.AppSettings["Port"]));

        private readonly ManualResetEvent _resetEvent = new ManualResetEvent(false);

        /// <summary>
        /// 发送短信
        /// </summary>
        /// <param name="phone"></param>
        /// <param name="content"></param>
        /// <returns></returns>
        public bool Send(string phone, string content)
        {
            bool ret = false;
            _resetEvent.Reset();
            Socket currentSocket = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
            try
            {
                currentSocket.BeginConnect(_point, CallBackMethod, currentSocket);
                if (_resetEvent.WaitOne(CONNECT_TIMEOUT, false))
                {
                    //6秒内网络正常，发送数据
                    byte[] byteSend = _defualtEncoding.GetBytes(string.Format(CONTENT_TEMPLATE, phone, content));
                    currentSocket.Send(byteSend);
                    byte[] message = new byte[1024];
                    //接收数据
                    int contentLength = currentSocket.Receive(message);
                    string result = _defualtEncoding.GetString(message, 0, contentLength);
                    if (!string.IsNullOrWhiteSpace(result) && result.Equals(SUCCESS_VALUE))
                    {
                        ret = true;
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.Error(ex);
                ret = false;
            }
            //Shutdown并且Close
            if (currentSocket.Connected)
            {
                currentSocket.Shutdown(SocketShutdown.Both);
            }
            currentSocket.Close();
            return ret;
        }

        private void CallBackMethod(IAsyncResult asyncresult)
        {
            _resetEvent.Set();
        }
    }
}
