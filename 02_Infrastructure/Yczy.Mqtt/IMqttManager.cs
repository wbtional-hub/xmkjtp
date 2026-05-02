using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Mqtt
{
    public interface IMqttManager : ISingletonDependency
    {
        /// <summary>
        /// 发布应用消息
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        Task PublishWriteTagMessage(List<SingleWriteData> data);
    }
}
