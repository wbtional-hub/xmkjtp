using Abp.Dependency;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public interface IBasicParameterOperationRepository : IBaseRepository<BasicParameterOperation, long>, ITransientDependency
    {

    }
}