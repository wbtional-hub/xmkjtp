using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 构筑物
    /// </summary>
    public class BasicStructureRepository : BaseRepository<BasicStructure, long>, IBasicStructureRepository
    {
        public BasicStructureRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
