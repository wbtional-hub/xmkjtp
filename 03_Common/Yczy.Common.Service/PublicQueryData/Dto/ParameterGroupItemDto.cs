using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 参数组成员项
    /// </summary>
    public class ParameterGroupItemDto : EntityDto<long>
    {
        /// <summary>
        /// 点位名称
        /// </summary>
        public string TagName
        { get; set; }

        /// <summary>
        /// 时间
        /// </summary>
        public DateTime? Time
        { get; set; }

        /// <summary>
        /// 值
        /// </summary>
        public double? Value
        { get; set; }

        /// <summary>
        /// 文本
        /// </summary>
        public string Text
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string Unit
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }
    }
}
