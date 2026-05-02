using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 文件帮助
    /// </summary>
    public class FileHelper
    {
        /// <summary>
        /// 统计文件大小
        /// </summary>
        /// <param name="fileSize">文件大小（单位Byte）</param>
        /// <returns></returns>
        public static string CountSize(long fileSize)
        {
            string result = string.Empty;
            long factSize = 0;
            factSize = fileSize;
            if (factSize < 0)
                result = "0Byte";
            else if (factSize >= 0 && factSize < 1024.00)
                result = factSize.ToString() + "Byte";
            else if (factSize >= 1024.00 && factSize < 1048576)
                result = (factSize / 1024.00).ToString("F2") + "K";
            else if (factSize >= 1048576 && factSize < 1073741824)
                result = (factSize / 1024.00 / 1024.00).ToString("F2") + "M";
            else if (factSize >= 1073741824 && factSize < 1099511627776)
                result = (factSize / 1024.00 / 1024.00 / 1024.00).ToString("F2") + "G";
            else if (factSize >= 1099511627776)
                result = (factSize / 1024.00 / 1024.00 / 1024.00 / 1024.00).ToString("F2") + "TB";

            if (result.LastIndexOf(".00") > 0)
            {
                result = result.Replace(".00", "");
            }
            return result;
        }
    }
}
