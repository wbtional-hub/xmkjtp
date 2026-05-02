using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤区划树Dto
    /// </summary>
    public class FilterDivisionTreeDto
    {
        public int? MinLevelNumber
        { get; set; }

        public int? MaxLevelNumber
        { get; set; }
    }
}
