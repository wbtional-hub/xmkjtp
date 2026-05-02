using Abp.Domain.Entities;
using AutoMapper;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_UserAndStation")]
    public class UserAndStation : Entity<long>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long UserId
        { get; set; }

        public long StationId
        { get; set; }

        /// <summary>
        /// 站点
        /// </summary>
        [Navigate(nameof(StationId))]
        public virtual Station Station
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                return Station?.StationName;
            }
        }

        public long GroupId
        { get; set; }

        [Navigate(nameof(GroupId))]
        public GroupInfo Group
        { get; set; }

        /// <summary>
        /// 分组名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string GroupName
        {
            get
            {
                return Group?.GroupName;
            }
        }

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
