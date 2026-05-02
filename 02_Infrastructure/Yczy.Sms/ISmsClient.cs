using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Sms
{
    /// <summary>
    /// 短信客户端接口
    /// </summary>
    public interface ISmsClient : ISingletonDependency
    {
        bool SendSms(string phoneNumberList, string templateParam, string templateCode);
    }
}
