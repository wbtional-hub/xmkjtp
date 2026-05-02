using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 构筑物名称
    /// </summary>
    public class QueryStructureWithParameterListDto
    {
        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        // <summary>
        /// 构筑物类型id
        /// </summary>
        public long StructureTypeId
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        public string StructureNo
        { get; set; }

        /// <summary>
        /// 参数列表
        /// </summary>
        public List<ParameterOfStationDto> ParameterList
        { get; set; }
    }
}
