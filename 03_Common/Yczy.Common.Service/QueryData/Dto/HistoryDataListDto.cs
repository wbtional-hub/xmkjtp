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
    /// 
    /// </summary>
    [AutoMapFrom(typeof(HistoryData))]
    public class HistoryDataListDto
    {
        public DateTime Time
        { get; set; }


        public string StationId
        { get; set; }


        public string ParameterId
        { get; set; }

        public string DataType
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
    }

    /// <summary>
    /// 导出列表Dto
    /// </summary>
    [AutoMapFrom(typeof(ExportHistoryData))]
    public class ExportHistoryDataListDto
    {
        public DateTime Time
        { get; set; }

        /// <summary>
        /// 值
        /// </summary>
        public double? Value
        { get; set; }

        /// <summary>
        /// 最小值
        /// </summary>
        public double? MinValue
        { get; set; }

        /// <summary>
        /// 最大值
        /// </summary>
        public double? MaxValue
        { get; set; }

        /// <summary>
        /// 平均值
        /// </summary>
        public double? MeanValue
        { get; set; }
    }
}
