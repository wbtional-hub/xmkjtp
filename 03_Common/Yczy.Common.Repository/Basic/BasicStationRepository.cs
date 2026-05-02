using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class BasicStationRepository : BaseRepository<BasicStation, long>, IBasicStationRepository
    {
        public BasicStationRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}