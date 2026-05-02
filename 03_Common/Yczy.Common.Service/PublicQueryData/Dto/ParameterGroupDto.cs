using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 参数组
    /// </summary>
    public class ParameterGroupDto
    {
        public string GroupName
        { get; set; }


        public int? GroupSerialNumber
        { get; set; }

        public List<ParameterGroupItemDto> Data
        { get; set; }
    }
}
