using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Repositories;
using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using System.Web.Http.Description;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 基础服务
    /// </summary>
    /// <typeparam name="TEntity"></typeparam>
    /// <typeparam name="TEntityListDto"></typeparam>
    /// <typeparam name="TEntityDetailsDto"></typeparam>
    /// <typeparam name="TGetListInput"></typeparam>
    /// <typeparam name="TCreateInput"></typeparam>
    /// <typeparam name="TUpdateInput"></typeparam>
    public interface IBaseAppService<TEntity, TEntityListDto, TEntityDetailsDto, TGetListInput, TCreateInput, TUpdateInput> :
        IApplicationService, ITransientDependency
        where TEntity : class, IEntity<long>
        where TEntityListDto : IEntityDto<long>
        where TEntityDetailsDto : IEntityDto<long>
        where TGetListInput : PagedAndSortedResultRequestDto
        where TUpdateInput : IEntityDto<long>
    {
        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="input">输入</param>
        /// <returns></returns>
        [HttpPost]
        TEntityDetailsDto Create(TCreateInput input);

        /// <summary>
        /// 删除
        /// </summary>
        /// <param name="id">id</param>
        /// <returns></returns>
        [HttpGet]
        bool DeleteById(long id);

        /// <summary>
        /// 获取明细
        /// </summary>
        /// <param name="id">id</param>
        /// <returns></returns>
        [HttpGet]
        TEntityDetailsDto GetById(long id);

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="input">输入</param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<TEntityListDto> GetList(TGetListInput input);

        /// <summary>
        /// 更新
        /// </summary>
        /// <param name="input">输入</param>
        /// <returns></returns>
        [HttpPost]
        TEntityDetailsDto Update(TUpdateInput input);
    }

}
