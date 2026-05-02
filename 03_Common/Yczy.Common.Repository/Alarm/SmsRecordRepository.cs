using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class SmsRecordRepository : BaseRepository<SmsRecord, long>, ISmsRecordRepository
    {
        public SmsRecordRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
