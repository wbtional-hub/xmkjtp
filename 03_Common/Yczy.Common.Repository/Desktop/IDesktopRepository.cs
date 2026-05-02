using Abp.Dependency;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 桌面仓储接口
    /// </summary>
    public interface IDesktopRepository : IBaseRepository<Division, long>, ITransientDependency
    {
        //DesktopQuantity GetDesktopQuantity();

        ///// <summary>
        ///// 按区划获取设施数量
        ///// </summary>
        //IList<StatisticalItem> GetFacilityCountByDivision();


        ///// <summary>
        ///// 按区划获取设施数量
        ///// </summary>
        //IList<StatisticalItem> GetFacilityCountByCategory();

        ///// <summary>
        ///// 按设施材质获取设施数量
        ///// </summary>
        ///// <returns></returns>
        //IList<StatisticalItem> GetFacilityCountByMaterial();
    }
}
