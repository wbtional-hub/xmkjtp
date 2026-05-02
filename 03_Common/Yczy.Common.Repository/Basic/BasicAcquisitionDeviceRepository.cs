using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class BasicAcquisitionDeviceRepository : BaseRepository<BasicAcquisitionDevice, long>, IBasicAcquisitionDeviceRepository
    {
        public BasicAcquisitionDeviceRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
