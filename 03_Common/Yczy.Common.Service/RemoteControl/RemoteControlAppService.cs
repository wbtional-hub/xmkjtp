using Abp.Application.Services;
using Abp.Extensions;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using RestSharp;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;
using Yczy.Mqtt;
using Yczy.Sms;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 远程控制
    /// </summary>
    public class RemoteControlAppService : ApplicationService, IRemoteControlAppService
    {
        //private string[] _dataType = new string[] { "switch", "analog", "cumulative" };

        private const string DATA_TYPE_PARSED = "parsed";

        private const string CACHE_KEY = "MonitoringData:Id:{0}";

        private readonly IBasicSensorParameterRepository _repository;

        private readonly IBasicParameterOperationRepository _parameterOperationRepository;

        private readonly IBasicOperationRecordRepository _basicOperationRecordRepository;

        private readonly IMqttManager _mqttManager;

        private readonly ISmsClient _smsClient;


        /// <summary>
        /// 构造函数
        /// </summary>
        public RemoteControlAppService(IBasicSensorParameterRepository repository, IBasicParameterOperationRepository parameterOperationRepository, IBasicOperationRecordRepository basicOperationRecordRepository, IMqttManager mqttManager, ISmsClient smsClient)
        {
            _repository = repository;
            _parameterOperationRepository = parameterOperationRepository;
            _basicOperationRecordRepository = basicOperationRecordRepository;
            _mqttManager = mqttManager;
            _smsClient = smsClient;
        }

        /// <summary>
        /// 写入数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public Result WriteData(WriteDataDto dto)
        {
            Result result = new Result(false, string.Empty);
            if (dto.Cid.IsNullOrWhiteSpace())
            {
                result.Success = false;
                result.ErrorCode = 1001;
                result.Message = "Cid不能为空";
                return result;
            }
            if (!dto.WriteValue.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1007;
                result.Message = "Value不能为空";
                return result;
            }
            if (!RedisHelper.Exists(string.Format("RemoteControlCode:Cid:{0}", dto.Cid)))
            {
                result.Success = false;
                result.ErrorCode = 1002;
                result.Message = "未通过短信验证";
                return result;
            }
            var writeDataConfig = GetConfig().Where(x => x.TagId == dto.Id && x.OperationCode == dto.OperationCode).FirstOrDefault();
            if (writeDataConfig == null)
            {
                result.Success = false;
                result.ErrorCode = 1003;
                result.Message = "无对应的远控操作";
                return result;
            }
            //if (dto.Value && !dto.OpeningValue.HasValue)
            //{
            //    result.Success = false;
            //    result.ErrorCode = 1004;
            //    result.Message = "闸门开度不能为空";
            //    return result;
            //}
            if (writeDataConfig.MinValue.HasValue && dto.WriteValue < writeDataConfig.MinValue)
            {
                result.Success = false;
                result.ErrorCode = 1005;
                result.Message = "写入值小于最小值";
                return result;
            }
            if (writeDataConfig.MaxValue.HasValue && dto.WriteValue > writeDataConfig.MaxValue)
            {
                result.Success = false;
                result.ErrorCode = 1006;
                result.Message = "写入值大于最大值";
                return result;
            }

            bool isSuccess = false;
            switch (writeDataConfig.DataType)
            {
                case "Float": isSuccess = float.TryParse(dto.WriteValue.Value.ToString(), out float val1); break;
                case "Boolean": isSuccess = (dto.WriteValue.Value == 1d || dto.WriteValue.Value == 0d); break;

                case "Byte": isSuccess = byte.TryParse(dto.WriteValue.Value.ToString(), out byte val3); break;
                case "SByte": isSuccess = sbyte.TryParse(dto.WriteValue.Value.ToString(), out sbyte val4); break;

                case "UInt16": isSuccess = ushort.TryParse(dto.WriteValue.Value.ToString(), out ushort val5); break;
                case "Int16": isSuccess = short.TryParse(dto.WriteValue.Value.ToString(), out short val6); break;

                case "UInt32": isSuccess = uint.TryParse(dto.WriteValue.Value.ToString(), out uint val7); break;
                case "Int32": isSuccess = int.TryParse(dto.WriteValue.Value.ToString(), out int val8); break;

                case "UInt64": isSuccess = ulong.TryParse(dto.WriteValue.Value.ToString(), out ulong val9); break;
                case "Int64": isSuccess = long.TryParse(dto.WriteValue.Value.ToString(), out long val10); break;

                case "Double": isSuccess = double.TryParse(dto.WriteValue.Value.ToString(), out double val11); break;
            }
            if (!isSuccess)
            {
                result.Success = false;
                result.ErrorCode = 1008;
                result.Message = "数据类型转换失败";
                return result;
            }
            writeDataConfig.WriteValue = dto.WriteValue.Value;

            try
            {
                string json = JsonConvert.SerializeObject(writeDataConfig);
                RedisHelper.Publish("RemoteControl", json);
                result.Success = true;
                result.ErrorCode = 0;
                result.Message = "远控操作成功";
                this.Logger.Info(json);
            }
            catch
            {
                result.Success = false;
                result.ErrorCode = 1004;
                result.Message = "远控操作失败";
            }
            return result;
        }

        /// <summary>
        /// 发送验证码
        /// </summary>
        /// <param name="cid"></param>
        /// <param name="smsReceiverId"></param>
        /// <param name="unit"></param>
        /// <returns></returns>
        public Result SendVerificationCode(string cid, long smsReceiverId, string unit)
        {
            Result result = new Result(false, string.Empty);
            string codeKey = string.Format("RemoteControlCode:Code:{0}", cid);
            string code = GetCode();

            var list = GetSmsReceiver(unit);
            var receiver = list.Where(x => x.Id == smsReceiverId).FirstOrDefault();
            if (receiver == null)
            {
                result.Success = false;
                result.ErrorCode = 2001;
                result.Message = "短信接收人不存在";
                return result;
            }
            bool sendSuccess = _smsClient.SendSms(receiver.Phone, string.Format("{{\"code\":\"{0}\"}}", code), "SMS_251105218");
            if (!sendSuccess)
            {
                result.Success = false;
                result.ErrorCode = 2002;
                result.Message = "发送验证码失败";
                return result;
            }
            RedisHelper.Set(codeKey, code, new TimeSpan(0, 5, 0));
            result.Success = true;
            result.Message = "发送验证码成功";
            return result;
        }

        /// <summary>
        /// 输入验证码
        /// </summary>
        /// <param name="cid"></param>
        /// <param name="code"></param>
        /// <returns></returns>
        public Result UseVerificationCode(string cid, string code)
        {
            Result result = new Result(false, string.Empty);
            string codeKey = string.Format("RemoteControlCode:Code:{0}", cid);
            string cachedCode = RedisHelper.Get<string>(codeKey);
            if (cachedCode.IsNullOrWhiteSpace())
            {
                result.Success = false;
                result.ErrorCode = 3001;
                result.Message = "验证码已过期";
                return result;
            }
            if (cachedCode != code)
            {
                result.Success = false;
                result.ErrorCode = 3002;
                result.Message = "输入验证码错误";
                return result;
            }
            RedisHelper.Del(codeKey);
            RedisHelper.Set(string.Format("RemoteControlCode:Cid:{0}", cid), code, new TimeSpan(0, 5, 0));
            result.Success = true;
            result.Message = "验证通过";
            return result;
        }

        private List<WriteDataConfig> GetConfig()
        {
            string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "WriteDataConfig.json");
            string content = File.ReadAllText(path, Encoding.UTF8);
            List<WriteDataConfig> data = JsonConvert.DeserializeObject<List<WriteDataConfig>>(content);
            return data;
        }

        private string GetCode()
        {
            Random ran = new Random();
            return ran.Next(100000, 999999).ToString();
        }

        public List<RemoteControlSmsReceiver> GetSmsReceiver(string unit)
        {
            string filename = string.Empty;
            if (unit == "bds")
            {
                filename = "BdsSmsVerifier.txt";
            }
            else if (unit == "smps")
            {
                filename = "SmsVerifier.txt";
            }
            else if (unit == "jhs")
            {
                filename = "JhsSmsVerifier.txt";
            }
            else if (unit == "txs")
            {
                filename = "TxsSmsVerifier.txt";
            }
            else
            {
                return new List<RemoteControlSmsReceiver>();
            }

            string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", filename);
            string content = File.ReadAllText(path, Encoding.UTF8);
            return JsonConvert.DeserializeObject<List<RemoteControlSmsReceiver>>(content);
        }

        /// <summary>
        /// 操作
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public async Task<Result> Operation(OperationInputDto dto)
        {
            Result result = new Result(false, string.Empty);

            #region 验证

            if (!dto.ParameterOperationId.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1001;
                result.Message = "ParameterOperationId不能为空";
                return result;
            }
            if (!dto.WriteValue.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1002;
                result.Message = "写入值不能为空";
                return result;
            }
            if (dto.Reason.IsNullOrWhiteSpace())
            {
                result.Success = false;
                result.ErrorCode = 1003;
                result.Message = "操作原因不能为空";
                return result;
            }
            if (dto.Password.IsNullOrWhiteSpace())
            {
                result.Success = false;
                result.ErrorCode = 1004;
                result.Message = "操作密码不能为空";
                return result;
            }
            if (dto.Password != "Ps666888")
            {
                result.Success = false;
                result.ErrorCode = 1009;
                result.Message = "密码输入不正确";
                return result;
            }
            var parameterOperation = _parameterOperationRepository.Where(x => x.Id == dto.ParameterOperationId).ToOne();
            if (parameterOperation == null)
            {
                result.Success = false;
                result.ErrorCode = 2001;
                result.Message = "无对应的远控操作";
                return result;
            }
            if (parameterOperation.MinValue.HasValue && dto.WriteValue < parameterOperation.MinValue)
            {
                result.Success = false;
                result.ErrorCode = 2002;
                result.Message = "写入值小于最小值";
                return result;
            }
            if (parameterOperation.MaxValue.HasValue && dto.WriteValue > parameterOperation.MaxValue)
            {
                result.Success = false;
                result.ErrorCode = 2003;
                result.Message = "写入值大于最大值";
                return result;
            }
            //if (!RedisHelper.Exists(string.Format("RemoteControlCode:Cid:{0}", dto.Cid)))
            //{
            //    result.Success = false;
            //    result.ErrorCode = 1002;
            //    result.Message = "未通过短信验证";
            //    return result;
            //}
            SingleWriteData singleWriteData = new SingleWriteData();
            singleWriteData.id = parameterOperation.WriteTag;

            bool isSuccess = false;
            switch (parameterOperation.DataType)
            {
                case "Float": isSuccess = float.TryParse(dto.WriteValue.Value.ToString(), out float val1); singleWriteData.v = val1; break;
                case "Boolean": isSuccess = (dto.WriteValue.Value == 1d || dto.WriteValue.Value == 0d); singleWriteData.v = (dto.WriteValue.Value == 1d); break;

                case "Byte": isSuccess = byte.TryParse(dto.WriteValue.Value.ToString(), out byte val3); singleWriteData.v = val3; break;
                case "SByte": isSuccess = sbyte.TryParse(dto.WriteValue.Value.ToString(), out sbyte val4); singleWriteData.v = val4; break;

                case "UInt16": isSuccess = ushort.TryParse(dto.WriteValue.Value.ToString(), out ushort val5); singleWriteData.v = val5; break;
                case "Int16": isSuccess = short.TryParse(dto.WriteValue.Value.ToString(), out short val6); singleWriteData.v = val6; break;

                case "UInt32": isSuccess = uint.TryParse(dto.WriteValue.Value.ToString(), out uint val7); singleWriteData.v = val7; break;
                case "Int32": isSuccess = int.TryParse(dto.WriteValue.Value.ToString(), out int val8); singleWriteData.v = val8; break;

                case "UInt64": isSuccess = ulong.TryParse(dto.WriteValue.Value.ToString(), out ulong val9); singleWriteData.v = val9; break;
                case "Int64": isSuccess = long.TryParse(dto.WriteValue.Value.ToString(), out long val10); singleWriteData.v = val10; break;

                case "Double": isSuccess = double.TryParse(dto.WriteValue.Value.ToString(), out double val11); singleWriteData.v = val11; break;
            }
            if (!isSuccess)
            {
                result.Success = false;
                result.ErrorCode = 2004;
                result.Message = "数据类型转换失败";
                return result;
            }
            #endregion

            var data = new List<SingleWriteData>() { singleWriteData };
            try
            {
                await _mqttManager.PublishWriteTagMessage(data);
                result.Success = true;
                result.Message = "操作成功";
                CreateOperationRecord(dto, parameterOperation);
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.ErrorCode = 2009;
                result.Message = ex.Message;
                return result;
            }
            return result;
        }

        /// <summary>
        /// 操作
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public async Task<Result> SimpleOperation(SimpleOperationInputDto dto)
        {
            Result result = new Result(false, string.Empty);

            #region 验证

            if (!dto.ParameterOperationId.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1001;
                result.Message = "ParameterOperationId不能为空";
                return result;
            }
            if (!dto.WriteValue.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1002;
                result.Message = "写入值不能为空";
                return result;
            }

            var parameterOperation = _parameterOperationRepository.Where(x => x.Id == dto.ParameterOperationId).ToOne();
            if (parameterOperation == null)
            {
                result.Success = false;
                result.ErrorCode = 2001;
                result.Message = "无对应的远控操作";
                return result;
            }
            if (parameterOperation.MinValue.HasValue && dto.WriteValue < parameterOperation.MinValue)
            {
                result.Success = false;
                result.ErrorCode = 2002;
                result.Message = "写入值小于最小值";
                return result;
            }
            if (parameterOperation.MaxValue.HasValue && dto.WriteValue > parameterOperation.MaxValue)
            {
                result.Success = false;
                result.ErrorCode = 2003;
                result.Message = "写入值大于最大值";
                return result;
            }
            SingleWriteData singleWriteData = new SingleWriteData();
            singleWriteData.id = parameterOperation.WriteTag;

            bool isSuccess = false;
            switch (parameterOperation.DataType)
            {
                case "Float": isSuccess = float.TryParse(dto.WriteValue.Value.ToString(), out float val1); singleWriteData.v = val1; break;
                case "Boolean": isSuccess = (dto.WriteValue.Value == 1d || dto.WriteValue.Value == 0d); singleWriteData.v = (dto.WriteValue.Value == 1d); break;

                case "Byte": isSuccess = byte.TryParse(dto.WriteValue.Value.ToString(), out byte val3); singleWriteData.v = val3; break;
                case "SByte": isSuccess = sbyte.TryParse(dto.WriteValue.Value.ToString(), out sbyte val4); singleWriteData.v = val4; break;

                case "UInt16": isSuccess = ushort.TryParse(dto.WriteValue.Value.ToString(), out ushort val5); singleWriteData.v = val5; break;
                case "Int16": isSuccess = short.TryParse(dto.WriteValue.Value.ToString(), out short val6); singleWriteData.v = val6; break;

                case "UInt32": isSuccess = uint.TryParse(dto.WriteValue.Value.ToString(), out uint val7); singleWriteData.v = val7; break;
                case "Int32": isSuccess = int.TryParse(dto.WriteValue.Value.ToString(), out int val8); singleWriteData.v = val8; break;

                case "UInt64": isSuccess = ulong.TryParse(dto.WriteValue.Value.ToString(), out ulong val9); singleWriteData.v = val9; break;
                case "Int64": isSuccess = long.TryParse(dto.WriteValue.Value.ToString(), out long val10); singleWriteData.v = val10; break;

                case "Double": isSuccess = double.TryParse(dto.WriteValue.Value.ToString(), out double val11); singleWriteData.v = val11; break;
            }
            if (!isSuccess)
            {
                result.Success = false;
                result.ErrorCode = 2004;
                result.Message = "数据类型转换失败";
                return result;
            }
            #endregion

            var data = new List<SingleWriteData>() { singleWriteData };
            try
            {
                await _mqttManager.PublishWriteTagMessage(data);
                result.Success = true;
                result.Message = "操作成功";
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.ErrorCode = 2009;
                result.Message = ex.Message;
                return result;
            }
            return result;
        }

        private readonly RestClient _restClient = new RestClient("https://open.ys7.com");

        private const string XI_MO_ACCESS_TOKEN = "Ys7AccessToken";

        /// <summary>
        /// 获取Token
        /// </summary>
        private string GetToken()
        {
            string accessToken = RedisHelper.Get<string>(XI_MO_ACCESS_TOKEN);
            if (accessToken.IsNullOrWhiteSpace())
            {
                IRestRequest request = new RestRequest("api/lapp/token/get", DataFormat.None)
               .AddParameter("appKey", "3376563cfa23407d99b5b467f4b9e17d", ParameterType.QueryString)
               .AddParameter("appSecret", "2de17aef477cecdc478f974c505a9fae", ParameterType.QueryString);

                var response = _restClient.Post<JObject>(request);
                if (response.IsSuccessful && response.StatusCode == HttpStatusCode.OK)
                {
                    JObject obj = JsonConvert.DeserializeObject<JObject>(response.Content);
                    accessToken = obj["data"]["accessToken"].ToString();
                    long expireTime = obj["data"]["expireTime"].Value<long>();
                    var ts = DateTimeHelper.GetDateTime(expireTime) - DateTime.Now;
                    RedisHelper.Set(XI_MO_ACCESS_TOKEN, accessToken, ts);
                }
            }
            return accessToken;
        }

        /// <summary>
        /// 远程开门
        /// </summary>
        /// <returns></returns>
        public Result RemoteOpenDoor()
        {
            Result result = new Result(false, string.Empty);
            IRestRequest request = new RestRequest("api/v3/device/acs/remote/door", DataFormat.None)
                .AddHeader("Content-Type", "application/x-www-form-urlencoded")
                .AddHeader("accessToken", GetToken())
                .AddParameter("cmd", "open", ParameterType.QueryString)
                .AddParameter("deviceSerial", "AK6353395", ParameterType.QueryString);

            var response = _restClient.Post<JObject>(request);
            if (response.IsSuccessful && response.StatusCode == HttpStatusCode.OK)
            {
                JObject obj = JsonConvert.DeserializeObject<JObject>(response.Content);
                if (obj["code"].ToString() == "200")
                {
                    result.Success = true;
                    result.Message = "远程开门成功";
                }
                else
                {
                    result.Success = false;
                    result.ErrorCode = Convert.ToInt32(obj["code"]);
                    result.Message = "远程开门失败";
                }
            }
            else
            {
                result.Success = false;
                result.Message = "远程开门失败";
            }
            return result;
        }

        /// <summary>
        /// 创建操作记录
        /// </summary>
        /// <param name="dto"></param>
        /// <param name="parameterOperation"></param>
        private void CreateOperationRecord(OperationInputDto dto, BasicParameterOperation parameterOperation)
        {
            BasicOperationRecord record = new BasicOperationRecord();
            record.ParameterOperationId = parameterOperation.Id;
            var p = _repository.Select.Include(x => x.Station).Where(x => x.Id == parameterOperation.ParameterId).ToOne();
            if (p != null)
            {
                record.StationId = p.StationId;
                record.StationName = p.Station.Name;
            }
            record.DeviceName = dto.DeviceName;
            record.OperationName = parameterOperation.OperationName;
            record.Reason = dto.Reason;
            record.CreationTime = DateTime.Now;
            record.CreatorUserId = this.AbpSession.UserId;
            record.CreatorRealName = this.AbpSession.GetRealname();
            _basicOperationRecordRepository.Insert(record);
        }

        /// <summary>
        /// 获取开门记录
        /// </summary>
        /// <param name="page"></param>
        /// <param name="rows"></param>
        /// <returns></returns>
        public Result GetOpenDoorList(int page, int rows)
        {
            Result result = new Result(false, string.Empty);
            IRestRequest request = new RestRequest("normalOpenDoorlog/extapi/list", DataFormat.None)
             .AddParameter("accessToken", GetToken(), ParameterType.QueryString)
             .AddParameter("extCommunityId", "58334", ParameterType.QueryString)
             .AddParameter("currPage", page, ParameterType.QueryString)
             .AddParameter("pageSize", rows, ParameterType.QueryString);

            var response = _restClient.Get(request);
            if (response.IsSuccessful && response.StatusCode == HttpStatusCode.OK)
            {
                XimoResult ret = JsonConvert.DeserializeObject<XimoResult>(response.Content);
                result.Success = true;
                result.Message = "成功";
                result.Tag = ret.data.list;
            }
            else
            {
                result.Success = false;
                result.Message = "失败";
            }
            return result;
        }
    }
}