using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤最新报警列表
    /// </summary>
    public class FilterLatestAlarmListDto
    {
        /// <summary>
        /// 场站id
        /// </summary>
        public string StationId
        { get; set; }

        /// <summary>
        /// 时间范围
        /// </summary>
        public string TimeRange
        { get; set; }
    }
}
