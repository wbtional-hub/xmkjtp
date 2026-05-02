using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    public static class DateTimeHelper
    {
        private static readonly DateTime dateTime1970 = new DateTime(1970, 1, 1, 8, 0, 0);
        private static readonly long tricks1970 = new DateTime(1970, 1, 1, 8, 0, 0).Ticks;

        /// <summary>
        /// 时间戳转日期
        /// </summary>
        /// <param name="timestamp">13位时间戳，毫秒(ms)</param>
        /// <returns></returns>
        public static DateTime GetDateTime(long timestamp)
        {
            long tricks = timestamp * 10000;
            long totalTicks = tricks1970 + tricks;//日期刻度
            return new DateTime(totalTicks);//转化为DateTim
        }

        public static long GetTimestamp(DateTime dateTime)
        {
            long timeStamp = (long)(dateTime - dateTime1970).TotalMilliseconds; // 相差秒数
            return timeStamp;
        }
    }
}
