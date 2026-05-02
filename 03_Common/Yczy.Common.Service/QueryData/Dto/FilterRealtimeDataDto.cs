using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤实时数据
    /// </summary>
    public class FilterRealtimeDataDto
    {
        public List<string> SensorCodeList
        { get; set; }

        public List<long> SensorIdList
        { get; set; }

        public List<long> StationIdList
        { get; set; }

        public List<long> GroupIdList
        { get; set; }
    }
}
