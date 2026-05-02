using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤组织Dto
    /// </summary>
    public class FilterOrganizationDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 排除的Id
        /// </summary>
        public long? ExcludedId
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 类型
        /// </summary>
        public string TypeValue
        { get; set; }

        /// <summary>
        /// 级别
        /// </summary>
        public int? LevelValue
        { get; set; }

        /// <summary>
        /// 特征
        /// </summary>
        public string Feature
        { get; set; }
    }
}
