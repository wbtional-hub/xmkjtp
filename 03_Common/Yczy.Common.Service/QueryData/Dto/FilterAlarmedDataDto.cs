using Abp.Application.Services.Dto;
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
    /// 过滤报警数据
    /// </summary>
    public class FilterAlarmedDataDto : PagedAndSortedResultRequestDto, ICustomValidate
    {
        private const string REALTIME = "realtime";
        private const string HOURLY = "hourly";
        private const string DAILY = "daily";

        /// <summary>
        /// 传感器id
        /// </summary>
        public string ParameterId
        { get; set; }

        /// <summary>
        /// 时间级别 realtime(时间查跨度3天),hourly(时间查跨度1个月) ,daily(时间查跨度1年)
        /// </summary>
        [Required]
        public string TimeLevel
        { get; set; }

        [Required]
        public DateTime StartTime
        { get; set; }

        [Required]
        public DateTime EndTime
        { get; set; }

        public string AlarmLevel
        { get; set; }

        public string AlarmType
        { get; set; }

        public void AddValidationErrors(CustomValidationContext context)
        {
            //if (StartTime > EndTime)
            //{
            //    context.Results.Add(new ValidationResult("EndTime必须大于StartTime"));
            //    return;
            //}
            //if (TimeLevel != REALTIME && TimeLevel != HOURLY && TimeLevel != DAILY)
            //{
            //    context.Results.Add(new ValidationResult("TimeLevel必须是realtime、hourly、daily"));
            //    return;
            //}
            //if (TimeLevel == REALTIME && EndTime > StartTime.AddDays(3))
            //{
            //    context.Results.Add(new ValidationResult("查询时间跨度大于3天"));
            //}
            //else if (TimeLevel == HOURLY && EndTime > StartTime.AddMonths(1))
            //{
            //    context.Results.Add(new ValidationResult("查询时间跨度大于1个月"));
            //}
            //else if (TimeLevel == DAILY && EndTime > StartTime.AddYears(1))
            //{
            //    context.Results.Add(new ValidationResult("查询时间跨度大于1年"));
            //}
        }
    }
}
