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
    [AutoMapFrom(typeof(AlarmRule))]
    public class AlarmRuleListDto : EntityDto<long>
    {
        public string AlarmRuleName
        { get; set; }

        public string AlarmType
        { get; set; }

        public string Description
        { get; set; }

        public string LimitType
        { get; set; }

        public double? LevelOneUpperLimit
        { get; set; }
        public double? LevelTwoUpperLimit
        { get; set; }
        public double? LevelThreeUpperLimit
        { get; set; }
        public double? LevelThreeLowerLimit
        { get; set; }
        public double? LevelTwoLowerLimit
        { get; set; }
        public double? LevelOneLowerLimit
        { get; set; }

        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }
        /// <summary>
        /// 是否启用报警处理
        /// </summary>
        public bool EnableAlarmProcess
        { get; set; }
    }
}
