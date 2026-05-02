using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 删除人真实姓名接口
    /// </summary>
    public interface IFullAuditedRealName : IFullAudited, ICreationAuditedRealName, IAuditedRealName
    {
        /// <summary>
        /// 删除人真实姓名
        /// </summary>
        string DeleterRealName
        { get; set; }
    }
}
