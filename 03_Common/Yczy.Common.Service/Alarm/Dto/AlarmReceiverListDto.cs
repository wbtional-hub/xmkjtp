using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 列表dto
    /// </summary>
    [AutoMapFrom(typeof(AlarmReceiver))]
    public class AlarmReceiverListDto : EntityDto<long>
    {
        public string RealName
        { get; set; }

        public string Phone
        { get; set; }

        public string Unit
        { get; set; }

        public bool IsEnabled
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
