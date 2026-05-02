using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 微信管理器
    /// </summary>
    public interface IWechatManager : ISingletonDependency
    {
        string GetOpenId(string code);
    }
}
