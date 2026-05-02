using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤dto
    /// </summary>
    public class FilterBasicSensorParameterDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 存在报警规则
        /// </summary>
        public bool? ExistAlarmRule
        { get; set; }

        /// <summary>
        /// 报警规则id
        /// </summary>
        public long? AlarmRuleId
        { get; set; }

        /// <summary>
        /// 场站id
        /// </summary>
        public long? StationId
        { get; set; }

        /// <summary>
        /// 构筑物类型id
        /// </summary>
        public long? StructureTypeId
        { get; set; }

        /// <summary>
        /// 设备类型id
        /// </summary>
        public long? DeviceTypeId
        { get; set; }

        /// <summary>
        /// 参数类型id
        /// </summary>
        public long? ParameterTypeId
        { get; set; }

        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string StructureName
        { get; set; }

        /// <summary>
        /// 数据类型
        /// </summary>
        public string DataType
        { get; set; }

        /// <summary>
        /// 是系统参数
        /// </summary>
        public bool? IsSystematic
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool? IsEnabled
        { get; set; }

        /// <summary>
        /// 是否置顶
        /// </summary>
        public bool? IsTop
        { get; set; }

        /// <summary>
        /// 是否列表显示
        /// </summary>
        public bool? IsList
        { get; set; }
    }
}
