using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤带参数构筑物Dto
    /// </summary>
    public class FilterStructureWithParameterDto
    {
        /// <summary>
        /// 厂站id
        /// </summary>
        public long? StationId
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string Name
        { get; set; }
    }
}
