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
    [AutoMapFrom(typeof(VisitorRegistration))]
    public class VisitorRegistrationListDto : EntityDto<long>
    {
        public string UnitName
        { get; set; }

        public string PersonnelName
        { get; set; }

        public int PersonnelNumber
        { get; set; }

        public string Reason
        { get; set; }

        public string Telephone
        { get; set; }

        public double EntryDuration
        { get; set; }

        public DateTime CreationTime
        { get; set; }
    }
}
