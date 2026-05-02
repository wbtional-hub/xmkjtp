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
    public class FilterBasicParameterTypeDto : ISortedResultRequest
    {
        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        /// <summary>
        /// 组名
        /// </summary>
        public string GroupName
        { get; set; }

        /// <summary>
        /// 排序
        /// </summary>
        public string Sorting
        { get; set; }
    }
}
