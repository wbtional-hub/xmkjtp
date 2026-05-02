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
    public class FilterBasicStationDto : ISortedResultRequest
    {
        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        /// <summary>
        /// 父级Id
        /// </summary>
        public long? ParentId
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 级别
        /// </summary>
        public int? LevelValue
        { get; set; }

        /// <summary>
        /// 排序
        /// </summary>
        public string Sorting
        { get; set; }

        /// <summary>
        /// 站点编码
        /// </summary>
        public string StationCode
        { get; set; }

        /// <summary>
        /// 构筑物类型id
        /// </summary>
        public string StructureTypeId
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        public string StructureNo
        { get; set; }

        /// <summary>
        /// 监测点类型名称
        /// </summary>
        public string TypeName
        { get; set; }
    }
}
