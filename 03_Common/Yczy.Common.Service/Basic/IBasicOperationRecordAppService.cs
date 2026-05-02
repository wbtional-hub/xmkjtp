using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    public interface IBasicOperationRecordAppService : IBaseAppService<BasicOperationRecord, BasicOperationRecordListDto, BasicOperationRecordDto, FilterBasicOperationRecordDto, CreateBasicOperationRecordDto, UpdateBasicOperationRecordDto>
    {
    }
}
