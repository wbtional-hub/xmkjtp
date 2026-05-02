using Abp.Domain.Entities.Auditing;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 最近修改人真实姓名接口
    /// </summary>
    public interface IAuditedRealName : IAudited, ICreationAuditedRealName
    {
        /// <summary>
        /// 最近修改人真实姓名
        /// </summary>
        string LastModifierRealName
        { get; set; }
    }
}
