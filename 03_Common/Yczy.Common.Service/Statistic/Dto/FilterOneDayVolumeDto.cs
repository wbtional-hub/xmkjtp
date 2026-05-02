using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤一天水量
    /// </summary>
    public class FilterOneDayVolumeDto
    {
        /// <summary>
        /// 站点id
        /// </summary>
        public string StationId
        { get; set; }

        /// <summary>
        /// 采集时间
        /// </summary>
        public DateTime CollectedTime
        { get; set; }
    }
}
