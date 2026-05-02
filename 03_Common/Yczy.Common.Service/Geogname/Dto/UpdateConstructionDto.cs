using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新建设或者改造信息Dto
    /// </summary>
    [AutoMapTo(typeof(Construction))]
    public class UpdateConstructionDto : EntityDto<long>
    {

        /// <summary>
        /// 建设或改造日期
        /// </summary>
        public DateTime ConstructionDate
        { get; set; }

        /// <summary>
        /// 建设或改造单位
        /// </summary>
        public string ConstructionUnit
        { get; set; }

        /// <summary>
        /// 第一施工单位
        /// </summary>
        public string FirstExecutiveUnit
        { get; set; }

        /// <summary>
        /// 第二施工单位
        /// </summary>
        public string SecondExecutiveUnit
        { get; set; }

        /// <summary>
        /// 保修期开始
        /// </summary>
        public DateTime? StartWarrantyPeriod
        { get; set; }

        /// <summary>
        /// 保修期截止
        /// </summary>
        public DateTime? EndWarrantyPeriod
        { get; set; }

    }
}
