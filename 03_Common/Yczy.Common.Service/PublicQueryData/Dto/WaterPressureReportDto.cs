using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 水压报表
    /// </summary>
    public class WaterPressureReportDto
    {
        public string FirstDayTime
        { get; set; }

        public double? FirstDayAverageVal
        { get; set; }

        public double? FirstDayMaxHourlyVal
        { get; set; }

        public double? FirstDayMinHourlyVal
        { get; set; }

        public double? FirstDayMaxVal
        { get; set; }

        public double? FirstDayMinVal
        { get; set; }

        public List<WaterPressureMinuteDataDto> FirstDay
        { get; set; }

        public string SecondDayTime
        { get; set; }

        public double? SecondDayAverageVal
        { get; set; }

        public double? SecondDayMaxHourlyVal
        { get; set; }

        public double? SecondDayMinHourlyVal
        { get; set; }

        public double? SecondDayMaxVal
        { get; set; }

        public double? SecondDayMinVal
        { get; set; }

        public List<WaterPressureMinuteDataDto> SecondDay
        { get; set; }
    }

    /// <summary>
    /// 水压分钟级数据
    /// </summary>
    public class WaterPressureMinuteDataDto
    {
        public string Time
        { get; set; }
        public double? H0
        { get; set; }
        public double? H1
        { get; set; }
        public double? H2
        { get; set; }
        public double? H3
        { get; set; }
        public double? H4
        { get; set; }
        public double? H5
        { get; set; }
        public double? H6
        { get; set; }
        public double? H7
        { get; set; }
        public double? H8
        { get; set; }
        public double? H9
        { get; set; }
        public double? H10
        { get; set; }
        public double? H11
        { get; set; }
        public double? H12
        { get; set; }
        public double? H13
        { get; set; }
        public double? H14
        { get; set; }
        public double? H15
        { get; set; }
        public double? H16
        { get; set; }
        public double? H17
        { get; set; }
        public double? H18
        { get; set; }
        public double? H19
        { get; set; }
        public double? H20
        { get; set; }
        public double? H21
        { get; set; }
        public double? H22
        { get; set; }
        public double? H23
        { get; set; }
    }
}
