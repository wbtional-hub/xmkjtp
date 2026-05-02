using Abp.Application.Services;
using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 多媒体服务接口
    /// </summary>
    public interface IMultimediaAppService : IApplicationService
    {
        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<MultimediaListDto> GetList(FilterMultimediaDto dto);

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [RemoteService(false)]
        bool Create(Multimedia dto);

        /// <summary>
        /// 删除
        /// </summary>
        /// <param name="id">主键Id</param>
        /// <returns></returns>
        [HttpGet]
        bool Delete(long id);

        /// <summary>
        /// 复制
        /// </summary>
        /// <param name="dto">复制多媒体Dto</param>
        /// <returns></returns>
        [HttpPost]
        List<MultimediaListDto> Copy(CopyMultimediaDto dto);
    }
}
