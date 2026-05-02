using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class OpenDoorRecordRepository : BaseRepository<OpenDoorRecord, long>, IOpenDoorRecordRepository
    {
        public OpenDoorRecordRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
