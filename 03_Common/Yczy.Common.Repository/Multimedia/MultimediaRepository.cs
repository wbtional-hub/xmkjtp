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
    /// 多媒体仓储
    /// </summary>
    public class MultimediaRepository : BaseRepository<Multimedia, long>, IMultimediaRepository
    {
        public MultimediaRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
