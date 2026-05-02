using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤Dto
    /// </summary>
    public class FilterParameterDto : ISortedResultRequest
    {
        /// <summary>
        /// 是否列表显示
        /// </summary>
        public bool? IsList
        { get; set; }

        /// <summary>
        /// 是否热门
        /// </summary>
        public bool? IsHot
        { get; set; }

        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
        { get; set; }

        /// <summary>
        /// 构筑物
        /// </summary>
        public List<long> StructureTypeIdList
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        public List<string> StructureNoList
        { get; set; }

        /// <summary>
        /// 设备id
        /// </summary>
        public List<long> DeviceTypeIdList
        { get; set; }

        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        /// <summary>
        /// 排序
        /// </summary>
        public string Sorting
        { get; set; }
    }
}
