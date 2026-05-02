using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 构筑物管理
    /// </summary>
    public interface IBasicStructureAppService : IBaseAppService<BasicStructure, BasicStructureListDto, BasicStructureDto, FilterBasicStructureDto, CreateBasicStructureDto, UpdateBasicStructureDto>
    {
    }
}
