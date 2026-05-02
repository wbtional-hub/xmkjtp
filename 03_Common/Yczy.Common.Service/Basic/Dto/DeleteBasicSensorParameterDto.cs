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
    /// 删除dto
    /// </summary>
    [AutoMapTo(typeof(BasicSensorParameter))]
    public class DeleteBasicSensorParameterDto : EntityDto<long>
    {

    }
}
