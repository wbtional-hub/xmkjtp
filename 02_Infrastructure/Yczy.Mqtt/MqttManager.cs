using MQTTnet;
using MQTTnet.Client;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

namespace Yczy.Mqtt
{
    public class MqttManager : IMqttManager
    {
        //private readonly MqttFactory _mqttFactory = new MqttFactory();

        private readonly string _server = "127.0.0.1";

        private readonly int _port = 8083;

        private readonly string _clientId = "XmpsClientWriter";

        private readonly string _username = "Xmps";

        private readonly string _password = "Xmps@1234";

        private readonly string _topic = "iotgateway/write/1001";

        private readonly JavaScriptSerializer _jsonSerialize = new JavaScriptSerializer();

        /// <summary>
        /// 发布写入tag消息
        /// </summary>
        /// <remarks>[{"id": "Channel1.Device1.Tag1","v": 42},{"id": "Channel1.Device1.Tag2","v": 523}]</remarks>
        /// <param name="data"></param>
        /// <returns></returns>
        public async Task PublishWriteTagMessage(List<SingleWriteData> data)
        {
            MqttFactory _mqttFactory = new MqttFactory();
            using (var mqttClient = _mqttFactory.CreateMqttClient())
            {
                var mqttClientOptions = new MqttClientOptionsBuilder()
                    .WithTcpServer(_server, _port)
                    .WithClientId(_clientId)
                    .WithCredentials(_username, _password)
                    .Build();

                await mqttClient.ConnectAsync(mqttClientOptions, CancellationToken.None);
                string payload = _jsonSerialize.Serialize(data);
                var applicationMessage = new MqttApplicationMessageBuilder()
                    .WithTopic(_topic)
                    .WithPayload(payload)
                    .Build();
                await mqttClient.PublishAsync(applicationMessage, CancellationToken.None);
                await mqttClient.DisconnectAsync();
            }
        }
    }
}
