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
    [AutoMapFrom(typeof(UserAndStation))]
    public class UserAndStationDetailDto : EntityDto<long>
    {
        public long UserId
        { get; set; }

        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public long GroupId
        { get; set; }

        public string GroupName
        { get; set; }

        public bool ReceiveLevelOneAlarm
        { get; set; }

        public bool ReceiveLevelTwoAlarm
        { get; set; }

        public bool ReceiveLevelThreeAlarm
        { get; set; }

        public bool ReceiveLevelOneAlarmOnWeChat
        { get; set; }

        public bool ReceiveLevelTwoAlarmOnWeChat
        { get; set; }

        public bool ReceiveLevelThreeAlarmOnWeChat
        { get; set; }

        /// <summary>
        /// 接收短信的恒值报警
        /// </summary>
        public bool ReceiveConstantValueAlarm
        { get; set; }

        /// <summary>
        /// 洁接微信的恒值报警
        /// </summary>
        public bool ReceiveConstantValueAlarmOnWeChat
        { get; set; }
    }
}
