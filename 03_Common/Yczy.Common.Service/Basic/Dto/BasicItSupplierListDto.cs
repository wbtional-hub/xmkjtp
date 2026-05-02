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
    /// IT供应商
    /// </summary>
    [AutoMapFrom(typeof(BasicItSupplier))]
    public class BasicItSupplierListDto : EntityDto<long>
    {
        public string Name
        { get; set; }

        public string AuthType
        { get; set; }

        public string WebScadaUrl
        { get; set; }

        public string CookieName
        { get; set; }
    }
}
