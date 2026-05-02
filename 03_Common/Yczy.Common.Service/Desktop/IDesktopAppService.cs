using Abp.Application.Services;
using Abp.Dependency;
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
    /// 桌面服务接口
    /// </summary>
    public interface IDesktopAppService : IApplicationService, ITransientDependency
    {
        ///// <summary>
        ///// 获取桌面的统计数量
        ///// </summary>
        ///// <returns></returns>
        //[HttpGet]
        //DesktopQuantity GetDesktopQuantity();

        ///// <summary>
        ///// 按区划获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //[HttpGet]
        //IList<StatisticalItem> GetFacilityCountByDivision();

        ///// <summary>
        ///// 按类别获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //[HttpGet]
        //IList<StatisticalItem> GetFacilityCountByCategory();

        ///// <summary>
        ///// 按设施材质获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //[HttpGet]
        //IList<StatisticalItem> GetFacilityCountByMaterial();
    }
}
