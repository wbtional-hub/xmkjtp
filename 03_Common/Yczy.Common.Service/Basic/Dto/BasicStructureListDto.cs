using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using FreeSql.DataAnnotations;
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
    /// 构筑物列表
    /// </summary>
    [AutoMapFrom(typeof(BasicStructure))]
    public class BasicStructureListDto : EntityDto<long>
    {
        public long id
        { 
            get { return Id; } 
        }

        public string state
        { 
            get 
            {
                if (this.Children != null && Children.Count > 0)
                {
                    return "closed";
                }
                else 
                {
                    return null;
                }

            } 
        }

        /// <summary>
        /// 父级设施类别Id
        /// </summary>
        public long? ParentId
        { get; set; }

        public long StationId
        { get; set; }

        public long ItSupplierId
        { get; set; }

        public long StructureTypeId
        { get; set; }

        public string StructureNo
        { get; set; }

        public string StructureImage
        { get; set; }

        [JsonProperty("text")]
        public string Name
        { get; set; }

        public string FullName
        { get; set; }

        public string WebScadaId
        { get; set; }

        public string OtherId
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public string AuthType
        { get; set; }

        public string WebScadaUrl
        { get; set; }

        public string CookieName
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [JsonProperty("children")]
        public List<BasicStructureListDto> Children
        { get; set; }
    }
}
