using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Dependency;

namespace Yczy.Core
{
    /// <summary>
    /// 雪花ID
    /// </summary>
    public interface ISnowflakeId : ISingletonDependency
    {
        long NewId();

        string AnalyzeId(long Id);
    }
}
