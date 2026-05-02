using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    [AutoMapTo(typeof(AlarmProcess))]
    public class CreateAlarmProcessDto
    {
        public long StationId
        { get; set; }

        public long? StructureId
        { get; set; }

        public long ParameterId
        { get; set; }

        /// <summary>
        /// 场站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string StructureName
        { get; set; }

        /// <summary>
        /// 位号名称
        /// </summary>
        public string ParameterName
        { get; set; }

        /// <summary>
        /// 位号值
        /// </summary>
        public double? ParameterValue
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string ParameterUnit
        { get; set; }

        /// <summary>
        /// 参考值
        /// </summary>
        public double? ReferenceValue
        { get; set; }

        /// <summary>
        /// 报警类型
        /// </summary>
        public string AlarmType
        { get; set; }

        /// <summary>
        /// 报警级别
        /// </summary>
        public int AlarmLevel
        { get; set; }

        /// <summary>
        /// 标题，一级超下限报警
        /// </summary>
        public string Title
        { get; set; }

        /// <summary>
        /// 报警时间
        /// </summary>
        public DateTime Time
        { get; set; }

        /// <summary>
        /// 创建时间
        /// </summary>
        public DateTime CreateTime
        { get; set; }
    }
}
