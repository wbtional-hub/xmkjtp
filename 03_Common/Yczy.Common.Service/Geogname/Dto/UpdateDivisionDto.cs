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
    [AutoMapTo(typeof(Division))]
    public class UpdateDivisionDto : EntityDto<long>
    {
        public string DivisionCode
        { get; set; }

        public string DivisionName
        { get; set; }

        public string DivisionFullName
        { get; set; }

        public string ParentDivisionCode
        { get; set; }

        public int LevelNumber
        { get; set; }

        public string Station
        { get; set; }
    }
}
