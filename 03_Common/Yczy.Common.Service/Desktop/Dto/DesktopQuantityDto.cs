using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 桌面统计数量Dto
    /// </summary>
    public class DesktopQuantityDto
    {
        public long FacilityQuantity
        { get; set; }

        public long GeognameQuantity
        { get; set; }

        public long FaultyFacilityQuantity
        { get; set; }

        public long UnprocessedWorkorderQuantity
        { get; set; }

        public long TodayInspectionRate
        { get; set; }
    }
}
