using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报表配置
    /// </summary>
    public class ReportConfigDto
    {
        public string StationName
        { get; set; }

        public long StationId
        { get; set; }

        public List<long> ParameterIdList
        { get; set; }
    }
}
