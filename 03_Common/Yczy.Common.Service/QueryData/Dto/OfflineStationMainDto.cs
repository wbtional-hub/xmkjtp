using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 离线站点主
    /// </summary>
    public class OfflineStationMainDto
    {
        public string Title
        { get; set; }

        public int Number
        {
            get
            {
                if (Child == null)
                {
                    return 0;
                }
                else
                {
                    return Child.Count();
                }
            }
        }

        public List<OfflineStationDetailDto> Child
        { get; set; }
    }
}
