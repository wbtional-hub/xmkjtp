using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 离线站点详情
    /// </summary>
    public class OfflineStationDetailDto
    {
        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public DateTime? UpdateTime
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
