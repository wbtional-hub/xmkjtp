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
    public class FilterBasicStructureTypeDto : ISortedResultRequest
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
        /// 排序
        /// </summary>
        public string Sorting
        { get; set; }
    }
}
