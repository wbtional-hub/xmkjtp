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
    /// <summary>
    /// 列表Dto
    /// </summary>
    [AutoMapFrom(typeof(Geogname))]
    public class GeognameListDto : AuditedEntityDto<long>
    {
        /// <summary>
        /// 标准名称
        /// </summary>
        public string StandardName
        { get; set; }

        /// <summary>
        /// 曾用名
        /// </summary>
        public string FormerName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 行政区划代码
        /// </summary>
        public string DivisionCode
        { get; set; }

        /// <summary>
        /// 区划名称
        /// </summary>
        public string DivisionName
        { get; set; }

        /// <summary>
        /// 类别代码
        /// </summary>
        public string CategoryCode
        { get; set; }

        /// <summary>
        /// 类别名称
        /// </summary>
        public string CategoryName
        { get; set; }
    }
}
