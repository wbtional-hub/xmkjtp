using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 时间级别
    /// </summary>
    public enum TimeLevel : int
    {
        /// <summary>
        /// 默认
        /// </summary>
        Default = 0,

        /// <summary>
        /// 1分钟
        /// </summary>
        OneMinutes = 1,

        /// <summary>
        /// 5分钟
        /// </summary>
        FiveMinutes = 5,

        /// <summary>
        /// 10分钟
        /// </summary>
        TenMinutes = 10,

        /// <summary>
        /// 15分钟
        /// </summary>
        FifteenMinutes = 15,

        /// <summary>
        /// 30分钟
        /// </summary>
        ThirtyMinutes = 30,

        /// <summary>
        /// 1小时
        /// </summary>
        AnHour = 60,

        /// <summary>
        /// 1天
        /// </summary>
        OneDay = 1440
    }
}
