using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 访客登记
    /// </summary>
    public interface IVisitorRegistrationAppService : IBaseAppService<VisitorRegistration, VisitorRegistrationListDto, VisitorRegistrationDto, FilterVisitorRegistrationDto, CreateVisitorRegistrationDto, UpdateVisitorRegistrationDto>
    {
    }
}
