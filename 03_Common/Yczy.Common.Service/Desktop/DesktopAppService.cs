using Abp.Application.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 桌面服务
    /// </summary>
    public class DesktopAppService : ApplicationService, IDesktopAppService
    {
        private readonly IDesktopRepository _desktopRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="desktopRepository"></param>
        public DesktopAppService(IDesktopRepository desktopRepository)
        {
            _desktopRepository = desktopRepository;
        }

        ///// <summary>
        ///// 获取桌面的统计数量
        ///// </summary>
        ///// <returns></returns>
        //public DesktopQuantity GetDesktopQuantity()
        //{
        //    return _desktopRepository.GetDesktopQuantity();
        //}

        ///// <summary>
        ///// 按区划获取设施数量
        ///// </summary>
        //public IList<StatisticalItem> GetFacilityCountByDivision()
        //{
        //    return _desktopRepository.GetFacilityCountByDivision();
        //}

        ///// <summary>
        ///// 按类别获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //public IList<StatisticalItem> GetFacilityCountByCategory()
        //{
        //    return _desktopRepository.GetFacilityCountByCategory();
        //}

        ///// <summary>
        ///// 按设施材质获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //public IList<StatisticalItem> GetFacilityCountByMaterial()
        //{
        //    return _desktopRepository.GetFacilityCountByMaterial();
        //}
    }
}
