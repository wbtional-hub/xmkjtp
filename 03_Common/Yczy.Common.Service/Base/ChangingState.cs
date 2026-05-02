using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 变化的状态
    /// </summary>
    public enum ChangingState
    {
        /// <summary>
        /// 普通的
        /// </summary>
        Normal = 0,

        /// <summary>
        /// 新建的
        /// </summary>
        Created = 1,

        /// <summary>
        /// 更新的
        /// </summary>
        Updated = 2,

        /// <summary>
        /// 删除的
        /// </summary>
        Deleted = 3
    }
}
