using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 补发dto
    /// </summary>
    public class RequestedReissueDto
    {
        /// <summary>
        /// 开始时间
        /// </summary>
        public DateTime StartTime
        { get; set; }

        /// <summary>
        /// 截止时间
        /// </summary>
        public DateTime EndTime
        { get; set; }


        public List<string> TagList
        { get; set; }
    }
}
