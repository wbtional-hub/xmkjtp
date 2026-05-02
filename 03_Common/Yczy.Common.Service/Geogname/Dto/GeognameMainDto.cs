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
    /// 主要的地名Dto
    /// </summary>
    [AutoMapFrom(typeof(Geogname))]
    public class GeognameMainDto
    {
        /// <summary>
        /// 主键
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 标准名称
        /// </summary>
        public string StandardName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 少数民族语书写
        /// </summary>
        public string MinorityLanguageName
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
