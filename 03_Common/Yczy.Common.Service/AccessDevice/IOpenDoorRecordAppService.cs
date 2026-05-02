using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 开门记录
    /// </summary>
    public interface IOpenDoorRecordAppService : IBaseAppService<OpenDoorRecord, OpenDoorRecordListDto, OpenDoorRecordDto, FilterOpenDoorRecordDto, CreateOpenDoorRecordDto, UpdateOpenDoorRecordDto>
    {
    }
}
