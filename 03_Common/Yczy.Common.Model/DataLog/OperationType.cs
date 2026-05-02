using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 操作类型
    /// </summary>
    public class OperationType
    {
        private static string _create = "Create";
        private static string _update = "Update";
        private static string _delete = "Delete";

        /// <summary>
        /// 创建
        /// </summary>
        public static string Create
        {
            get
            {
                return _create;
            }
        }

        /// <summary>
        /// 更新
        /// </summary>
        public static string Update
        {
            get
            {
                return _update;
            }
        }

        /// <summary>
        /// 删除
        /// </summary>
        public static string Delete
        {
            get
            {
                return _delete;
            }
        }
    }
}
