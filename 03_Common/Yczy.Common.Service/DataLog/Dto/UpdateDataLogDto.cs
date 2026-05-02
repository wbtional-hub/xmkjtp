using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新数据日志Dto
    /// </summary>
    [AutoMapTo(typeof(DataLog))]
    public class UpdateDataLogDto : EntityDto<long>
    {

    }
}
