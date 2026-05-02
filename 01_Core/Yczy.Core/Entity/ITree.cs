using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 树形实体接口
    /// </summary>
    public interface ITree<TEntity>
    {
        /// <summary>
        /// 父节点Id
        /// </summary>
        long? ParentId
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        List<TEntity> Children
        { get; set; }
    }
}
