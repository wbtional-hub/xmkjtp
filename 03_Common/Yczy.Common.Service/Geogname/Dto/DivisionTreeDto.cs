using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Abp.AutoMapper;
using AutoMapper;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 区划树Dto
    /// </summary>
    [AutoMapFrom(typeof(Division))]
    public class DivisionTreeDto
    {
        private string _state = "closed";

        /// <summary>
        /// 主键id
        /// </summary>
        [JsonProperty("id")]
        public long Id
        { get; set; }

        [JsonProperty("name")]
        public string DivisionName
        { get; set; }

        [JsonProperty("code")]
        public string DivisionCode
        { get; set; }

        [JsonProperty("parentcode")]
        public string ParentDivisionCode
        { get; set; }


        /// <summary>
        /// 
        /// </summary>
        [JsonProperty("state"), IgnoreMap]
        public string State
        {
            get 
            { 
                return _state; 
            }
            set { _state = value; }
        }

        /// <summary>
        /// 
        /// </summary>
        [JsonProperty("children", NullValueHandling = NullValueHandling.Ignore), IgnoreMap]
        public List<DivisionTreeDto> Children
        { get; set; }
    }
}
