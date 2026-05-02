using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 泵站日报表
    /// </summary>
    public class PumpStationDailyReportDto
    {
        /// <summary>
        /// 时间
        /// </summary>
        public string Time
        { get; set; }

        /// <summary>
        /// 累计流量
        /// </summary>
        public double? Ljll
        { get; set; }

        /// <summary>
        /// 瞬时流量
        /// </summary>
        public double? Ssll
        { get; set; }

        /// <summary>
        /// 格栅前水位
        /// </summary>
        public double? Gsqsw
        { get; set; }
        /// <summary>
        /// 泵井水位
        /// </summary>
        public double? Bksw
        { get; set; }
        /// <summary>
        /// 总用电量
        /// </summary>
        public double? Ydl
        { get; set; }
        /// <summary>
        /// 自用水累计流量
        /// </summary>
        public double? Zysljll
        { get; set; }
        /// <summary>
        /// 小时雨量
        /// </summary>
        public double? Xsyl
        { get; set; }
        /// <summary>
        /// 累计雨量
        /// </summary>
        public double? Ljyl
        { get; set; }
        /// <summary>
        /// 1#格栅运行状态
        /// </summary>
        public string Gsyxzt1
        { get; set; }
        /// <summary>
        /// 1#格栅累计运行时间
        /// </summary>
        public double? Gsyxsj1
        { get; set; }
        /// <summary>
        /// 2#格栅运行状态
        /// </summary>
        public string Gsyxzt2
        { get; set; }
        /// <summary>
        /// 2#格栅累计运行时间
        /// </summary>
        public double? Gsyxsj2
        { get; set; }
        /// <summary>
        /// 除臭设备运行状态
        /// </summary>
        public string Ccyxzt
        { get; set; }
        /// <summary>
        /// 除臭设备运行时间
        /// </summary>
        public double? Ccyxsj
        { get; set; }

        /// <summary>
        /// 1#水泵运行状态
        /// </summary>
        public string Sbyxzt1
        { get; set; }
        /// <summary>
        /// 1#水泵累计运行时间
        /// </summary>
        public double? Sbyxsj1
        { get; set; }
        /// <summary>
        /// 1#水泵电流
        /// </summary>
        public double? Sbyxdl1
        { get; set; }
        /// <summary>
        /// 2#水泵运行状态
        /// </summary>
        public string Sbyxzt2
        { get; set; }
        /// <summary>
        /// 2#水泵累计运行时间
        /// </summary>
        public double? Sbyxsj2
        { get; set; }
        /// <summary>
        /// 2#水泵电流
        /// </summary>
        public double? Sbyxdl2
        { get; set; }
        /// <summary>
        /// 3#水泵运行状态
        /// </summary>
        public string Sbyxzt3
        { get; set; }
        /// <summary>
        /// 3#水泵累计运行时间
        /// </summary>
        public double? Sbyxsj3
        { get; set; }
        /// <summary>
        /// 3#水泵电流
        /// </summary>
        public double? Sbyxdl3
        { get; set; }
        /// <summary>
        /// 4#水泵运行状态
        /// </summary>
        public string Sbyxzt4
        { get; set; }
        /// <summary>
        /// 4#水泵累计运行时间
        /// </summary>
        public double? Sbyxsj4
        { get; set; }
        /// <summary>
        /// 4#水泵电流
        /// </summary>
        public double? Sbyxdl4
        { get; set; }
        /// 5#水泵运行状态
        /// </summary>
        public string Sbyxzt5
        { get; set; }
        /// <summary>
        /// 5#水泵累计运行时间
        /// </summary>
        public double? Sbyxsj5
        { get; set; }
        /// <summary>
        /// 5#水泵电流
        /// </summary>
        public double? Sbyxdl5
        { get; set; }

    }
}
