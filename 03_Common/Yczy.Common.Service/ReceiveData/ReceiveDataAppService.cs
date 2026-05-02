using Abp.Application.Services;
using Abp.Web.Models;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 接收数据服务
    /// </summary>
    public class ReceiveDataAppService : ApplicationService, IReceiveDataAppService
    {
        private const string REDIS_KEY = "AppMessage";

        private const string OK = "ok";

        private const bool FALSE = false;

        private const bool TRUE = true;

        private const int ERROR_CODE_VAL = 1;

        private const string ERROR_CODE_MESSAGE = "数据不能为空";

        private const string TOPIC = "PostWaterQuality";

        private const string SENDER_ID = "ZLMD";

        /// <summary>
        /// 接收旋思厂家数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public Result ReceiveXuansiData(XuansiCreateDto dto)
        {
            Result ret = new Result();
            if (dto == null || dto.datas == null || !dto.datas.Any())
            {
                ret.Success = FALSE;
                ret.ErrorCode = ERROR_CODE_VAL;
                ret.Message = ERROR_CODE_MESSAGE;
                return ret;
            }

            MqttAppMessage mqttAppMessage = new MqttAppMessage();
            mqttAppMessage.SenderId = SENDER_ID;
            mqttAppMessage.Topic = TOPIC;
            mqttAppMessage.Retain = false;
            mqttAppMessage.QoS = 1;
            mqttAppMessage.Payload = JsonConvert.SerializeObject(dto);

            RedisHelper.LPush(REDIS_KEY, mqttAppMessage);
            ret.Success = TRUE;
            ret.Message = OK;
            return ret;
        }
    }
}
