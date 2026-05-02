using Aliyun.Acs.Core;
using Aliyun.Acs.Core.Profile;
using Aliyun.Acs.Core.Exceptions;
using Aliyun.Acs.Core.Http;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;

namespace Yczy.Sms
{
    /// <summary>
    /// 短信客户端
    /// </summary>
    public class SmsClient : ISmsClient
    {
        private static readonly string _accessKeyId = ConfigurationManager.AppSettings["AccessKeyId"];

        private static readonly string _accessKeySecret = ConfigurationManager.AppSettings["AccessKeySecret"];

        private static readonly string _signName = ConfigurationManager.AppSettings["SignName"];

        private static DefaultAcsClient _client;

        public static void Init()
        {
            _client = CreateClient(_accessKeyId, _accessKeySecret);
        }

        private static DefaultAcsClient CreateClient(string accessKeyId, string accessKeySecret)
        {
            IClientProfile profile = DefaultProfile.GetProfile("ap-northeast-1", accessKeyId, accessKeySecret);
            return new DefaultAcsClient(profile);
        }

        /// <summary>
        /// 发送短信
        /// </summary>
        /// <param name="phoneNumberList"></param>
        /// <param name="templateParam"></param>
        /// <param name="templateCode"></param>
        /// <returns></returns>
        public bool SendSms(string phoneNumberList, string templateParam, string templateCode)
        {
            CommonRequest request = new CommonRequest();
            request.Method = MethodType.POST;
            //备用地址：xmpssms.zhhzz.cn:8044
            request.Domain = "dysmsapi.aliyuncs.com";
            request.Version = "2017-05-25";
            request.Action = "SendSms";
            //request.Protocol = ProtocolType.HTTP;
            request.AddQueryParameters("PhoneNumbers", phoneNumberList);
            request.AddQueryParameters("SignName", _signName); //短信签名名称
            request.AddQueryParameters("TemplateCode", templateCode); //短信模板CODE
            request.AddQueryParameters("TemplateParam", templateParam);
            try
            {
                CommonResponse response = _client.GetCommonResponse(request);
                string ret = Encoding.UTF8.GetString(response.HttpResponse.Content);
                SendResultDto dto = JsonConvert.DeserializeObject<SendResultDto>(ret);
                if (dto.Message == "OK")
                {
                    return true;
                }
                return false;
            }
            catch (ServerException e)
            {
                return false;
            }
            catch (ClientException e)
            {
                return false;
            }
        }

    }
}
