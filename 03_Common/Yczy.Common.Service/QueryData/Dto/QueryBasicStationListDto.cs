using Abp.AutoMapper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 查询站点dto
    /// </summary>
    [AutoMapFrom(typeof(BasicStation))]
    public class QueryBasicStationListDto
    {
        /// <summary>
        /// 主键
        /// </summary>
        [JsonProperty(PropertyName = "i")]
        public long Id
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        [JsonProperty(PropertyName = "f")]
        public string Name
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        [JsonProperty(PropertyName = "n")]
        public string Code
        { get; set; }

        /// <summary>
        /// 参数列表
        /// </summary>
        [JsonProperty(PropertyName = "pl")]
        public List<QueryBasicSensorParameterListDto> ParameterList
        { get; set; }
    }
}
