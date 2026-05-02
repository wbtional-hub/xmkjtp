using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 
    /// </summary>
    [AutoMapFrom(typeof(Station))]
    public class StationListDto : EntityDto<long>
    {
        public long DivisionId
        { get; set; }

        public string DivisionName
        { get; set; }

        public string StationName
        { get; set; }

        public string StationCode
        { get; set; }

        public double? Longitude
        { get; set; }

        public double? Latitude
        { get; set; }

        public string Address
        { get; set; }

        public string ContactOne
        { get; set; }

        public string ContactOnePhone
        { get; set; }

        public string ContactTwo
        { get; set; }

        public string ContactTwoPhone
        { get; set; }

        public DateTime? UpdateTime
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public bool IsDisplay
        { get; set; }

        public List<GroupInfoListDto> GroupList
        { get; set; }
    }
}
