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
    /// 报警仓储
    /// </summary>
    public class AlarmReceiverRepository : BaseRepository<AlarmReceiver, long>, IAlarmReceiverRepository
    {
        public AlarmReceiverRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
