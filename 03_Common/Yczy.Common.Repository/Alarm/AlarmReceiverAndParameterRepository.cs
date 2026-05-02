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
    /// 报警接收人和参数
    /// </summary>
    public class AlarmReceiverAndParameterRepository : BaseRepository<AlarmReceiverAndParameter, long>, IAlarmReceiverAndParameterRepository
    {
        public AlarmReceiverAndParameterRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
