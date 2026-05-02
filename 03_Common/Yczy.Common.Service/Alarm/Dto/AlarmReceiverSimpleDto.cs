using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Extensions;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警接收人
    /// </summary>
    [AutoMapFrom(typeof(AlarmReceiver))]
    public class AlarmReceiverSimpleDto : EntityDto<long>
    {
        public string RealName
        { get; set; }

        [JsonIgnore]
        public string Phone
        { get; set; }

        public string Unit
        { get; set; }

        /// <summary>
        /// 显示电话号码
        /// </summary>
        public string DisplayPhone
        {
            get
            {
                if (!Phone.IsNullOrWhiteSpace() && Phone.Length >= 11)
                {
                    return Phone.Substring(0, 3) + "****" + Phone.Substring(6);
                }
                return Phone;
            }
        }
    }
}
