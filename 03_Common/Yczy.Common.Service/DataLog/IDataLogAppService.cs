using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 数据日志服务接口
    /// </summary>
    public interface IDataLogAppService : IBaseAppService<DataLog, DataLogListDto, DataLogDto, FilterDataLogDto, CreateDataLogDto, UpdateDataLogDto>
    {
    
    }
}
