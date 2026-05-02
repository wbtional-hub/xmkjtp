using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 基础服务
    /// </summary>
    public interface IBasicAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取站点列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicStationListDto> GetBasicStationList(FilterBasicStationDto dto);

        /// <summary>
        /// 获取构筑物类型列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicStructureTypeListDto> GetBasicStructureTypeList(FilterBasicStructureTypeDto dto);

        /// <summary>
        /// 获取设备类型列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicDeviceTypeListDto> GetBasicDeviceTypeList(FilterBasicDeviceTypeDto dto);

        /// <summary>
        /// 获取参数类型列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicParameterTypeListDto> GetBasicParameterTypeList(FilterBasicParameterTypeDto dto);


        /// <summary>
        /// 获取传感器参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicSensorParameterListDto> GetBasicSensorParameterList(FilterBasicSensorParameterDto dto);
    }
}
