using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 当日水量
    /// </summary>
    public class OneDayVolumeDto
    {
        /// <summary>
        /// 当日进水量
        /// </summary>
        public double? OneDayInflowVolume
        { get; set; }

        /// <summary>
        /// 前一日进水量
        /// </summary>
        public double? PreviousDayInflowVolume
        { get; set; }

        /// <summary>
        /// 进水差值率
        /// </summary>
        public double? InflowDifferenceRate
        { get; set; }

        /// <summary>
        /// 当日出水量
        /// </summary>
        public double? OneDayOutflowVolume
        { get; set; }

        /// <summary>
        /// 前一日出水量
        /// </summary>
        public double? PreviousDayOutflowVolume
        { get; set; }

        /// <summary>
        /// 出水差值率
        /// </summary>
        public double? OutflowDifferenceRate
        { get; set; }

    }
}
