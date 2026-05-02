using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 数据表名
    /// </summary>
    public class DataTableName
    {
        private static string _facility = "Biz_Facility";

        /// <summary>
        /// 设施表
        /// </summary>
        public static string Facility
        {
            get
            {
                return _facility;
            }
        }
    }
}
