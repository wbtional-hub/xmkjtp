using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 离线站点数量
    /// </summary>
    public class OfflineStationCountDto
    {
        public int StationCount
        { get; set; }

        public int MonitoringPointCount
        { get; set; }

        public long UnconfirmedCount
        { get; set; }
    }
}
