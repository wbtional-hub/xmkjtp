using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterSensorDto : PagedAndSortedResultRequestDto
    {
        public long? GroupId
        { get; set; }

        public long? AlarmRuleId
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string SensorName
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        public string SensorCode
        { get; set; }

        /// <summary>
        /// 关键字
        /// </summary>
        public string SensorKey
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool? EnableAlarm
        { get; set; }

        /// <summary>
        /// 数据类型，开关量，模拟量，累积量
        /// </summary>
        public string DataType
        { get; set; }

        /// <summary>
        /// 是否显示
        /// </summary>
        public bool? IsDisplay
        { get; set; }
    }
}
