using Abp.Domain.Entities.Auditing;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 创建人真实姓名接口
    /// </summary>
    public interface ICreationAuditedRealName : ICreationAudited
    {
        /// <summary>
        /// 创建人真实姓名
        /// </summary>
        string CreatorRealName
        { get; set; }
    }
}
