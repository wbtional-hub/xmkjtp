using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// Mqtt应用消息
    /// </summary>
    public class MqttAppMessage
    {
        public string SenderId
        { get; set; }

        /// <summary>
        /// 
        /// </summary>
        public string Payload
        { get; set; }

        /// <summary>
        /// 
        /// </summary>
        public string Topic
        { get; set; }

        public int QoS
        { get; set; }

        public bool Retain
        { get; set; }
    }
}
