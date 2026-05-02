using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class ParseValueRuleRepository : BaseRepository<ParseValueRule, long>, IParseValueRuleRepository
    {
        public ParseValueRuleRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
