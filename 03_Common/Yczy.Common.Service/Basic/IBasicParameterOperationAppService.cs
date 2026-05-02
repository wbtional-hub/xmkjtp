using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    public interface IBasicParameterOperationAppService : IBaseAppService<BasicParameterOperation, BasicParameterOperationListDto, BasicParameterOperationDto, FilterBasicParameterOperationDto, CreateBasicParameterOperationDto, UpdateBasicParameterOperationDto>
    {
    }
}
