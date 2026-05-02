using Abp.Runtime.Validation;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤多媒体
    /// </summary>
    public class FilterMultimediaDto : ICustomValidate
    {
        /// <summary>
        /// 设备编码
        /// </summary>
        public string DeviceCode
        { get; set; }

        /// <summary>
        /// 开始时间
        /// </summary>
        public DateTime? StartTime
        { get; set; }

        /// <summary>
        /// 截止时间
        /// </summary>
        public DateTime? EndTime
        { get; set; }

        /// <summary>
        /// 页数，从1开始，表示第几页
        /// </summary>
        [Required]
        [Range(0, int.MaxValue)]
        public int Page
        { get; set; }

        /// <summary>
        /// 每页记录数，表示一页有几条记录
        /// </summary>
        [Required]
        [Range(0, 200)]
        public int Size
        { get; set; }

        /// <summary>
        /// 添加验证错误
        /// </summary>
        /// <param name="context"></param>
        public void AddValidationErrors(CustomValidationContext context)
        {
            if (StartTime.HasValue && EndTime.HasValue)
            {
                if (StartTime > EndTime)
                {
                    context.Results.Add(new ValidationResult("StartTime不能大于EndTime"));
                    return;
                }
                var ts = EndTime.Value - StartTime.Value;
                if (ts.TotalDays > 7)
                {
                    context.Results.Add(new ValidationResult("查询时间跨度不能超过1周"));
                    return;
                }
            }
        }
    }
}
