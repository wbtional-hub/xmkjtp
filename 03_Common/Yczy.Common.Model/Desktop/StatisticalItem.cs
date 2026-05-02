using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 统计项
    /// </summary>
    public class StatisticalItem
    {
        public long Id
        { get; set; }

        public string Code
        { get; set; }

        public string Name
        { get; set; }

        public int Total
        { get; set; }
    }
}
