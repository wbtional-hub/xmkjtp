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
    [AutoMapFrom(typeof(GroupInfo))]
    public class GroupInfoDetailDto : EntityDto<long>
    {
        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public string GroupName
        { get; set; }

        public string GroupCode
        { get; set; }

        public string TypeCode
        { get; set; }

        public string Introduction
        { get; set; }

        public DateTime? UpdateTime
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public bool IsDisplay
        { get; set; }
    }
}
