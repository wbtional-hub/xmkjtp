using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 桌面统计数量
    /// </summary>
    public class DesktopQuantity
    {
        public int FacilityQuantity
        { get; set; }

        public int GeognameQuantity
        { get; set; }

        public int FaultyFacilityQuantity
        { get; set; }

        public int UnprocessedWorkorderQuantity
        { get; set; }

        public int TodayInspectionRate
        { get; set; }
    }
}
