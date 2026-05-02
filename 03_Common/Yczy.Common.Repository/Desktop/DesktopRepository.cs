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
    /// 桌面仓储
    /// </summary>
    public class DesktopRepository : BaseRepository<Division, long>, IDesktopRepository
    {
        public DesktopRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }

//        /// <summary>
//        /// 获取桌面的统计数量
//        /// </summary>
//        /// <returns></returns>
//        public DesktopQuantity GetDesktopQuantity()
//        {
//            string sql =
//@"select (select count(1) from Biz_Facility where IsDeleted = 0) as FacilityQuantity
//	,(select count(1) from Biz_Geogname where IsDeleted = 0) as GeognameQuantity
//	,(select count(1) from Biz_Facility where IsDeleted = 0 and (RunningStatus = 3 or RunningStatus = 4)) as FaultyFacilityQuantity
//	,(select count(1) from Biz_Workorder where IsDeleted = 0 and [Status] = '待处理') as UnprocessedWorkorderQuantity
//	,(select ISNULL(AVG(CompletionRate),0) from Biz_InspectionRecord where IsDeleted = 0 and Convert(date,CreationTime,23) = Convert(date,getdate(),23)) as TodayInspectionRate";

//            return this.Orm.Select<DesktopQuantity>().WithSql($"({sql})").ToOne();
//        }

//        /// <summary>
//        /// 按区划获取设施数量
//        /// </summary>
//        public IList<StatisticalItem> GetFacilityCountByDivision()
//        {
//            string sql =
//@"select
//    Id,
//	DivisionCode as Code,
//	DivisionName as Name,
//	(select count(1) from Biz_Facility where DivisionId = Biz_Division.Id and IsDeleted = 0) as Total
//from Biz_Division where exists(
//    select 1 from Biz_Facility where IsDeleted = 0 and DivisionId = Biz_Division.Id
//)";
//            return this.Orm.Select<StatisticalItem>().WithSql($"({sql})").OrderBy(x=>x.Code).ToList();
//        }

//        /// <summary>
//        /// 按类别获取设施数量
//        /// </summary>
//        public IList<StatisticalItem> GetFacilityCountByCategory()
//        {
//            string sql =
//@"select 
//	Id,
//	CategoryCode as Code,
//	CategoryName as Name,
//	(select count(1) from Biz_Facility where FacilityCategoryId = Biz_FacilityCategory.Id and IsDeleted = 0) as Total
//from Biz_FacilityCategory 
//where IsDeleted = 0 and exists (
//	select 1 from Biz_Facility where IsDeleted = 0 and FacilityCategoryId = Biz_FacilityCategory.Id
//)";

//            return this.Orm.Select<StatisticalItem>().WithSql($"({sql})").OrderBy(x => x.Code).ToList();
//        }

//        /// <summary>
//        /// 获取设施比例
//        /// </summary>
//        public void GetFacilityProportion()
//        {

//        }

//        /// <summary>
//        /// 按设施材质获取设施数量
//        /// </summary>
//        /// <returns></returns>
//        public IList<StatisticalItem> GetFacilityCountByMaterial()
//        {
//            string sql =
//@"select 
//	ROW_NUMBER() over(order by Material) as Id,
//	Material as Code,
//	Material as Name,
//	Count(Material) as Total
//from Biz_Facility
//where IsDeleted = 0 and Material is not null and len(Material)>0
//group by Material
//union all
//select 
//	0 as Id,
//	'未知' AS Code,
//	'未知' AS Name,
//	Count(ID) as Total
//from Biz_Facility
//where IsDeleted = 0 and (Material is null OR len(Material)=0)";

//            return this.Orm.Select<StatisticalItem>().WithSql($"({sql})").OrderBy(x => x.Code).ToList();
//        }
    }
}
