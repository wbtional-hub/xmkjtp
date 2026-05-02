using Abp.Extensions;
using FreeSql;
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
    /// 分组服务
    /// </summary>
    public class GroupInfoAppService : BaseAppService<GroupInfo, GroupInfoListDto, GroupInfoDetailDto, FilterGroupInfoDto, CreateGroupInfoDto, UpdateGroupInfoDto>, IGroupInfoAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public GroupInfoAppService(IGroupInfoRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<GroupInfo> CreateGetListSelector(FilterGroupInfoDto input)
        {
            return _repository.Select.Include(x => x.Station)
                .WhereIf(!input.GroupCode.IsNullOrWhiteSpace(), x => x.GroupCode.Contains(input.GroupCode))
                .WhereIf(!input.GroupName.IsNullOrWhiteSpace(), x => x.GroupName.Contains(input.GroupName))
                .WhereIf(input.StationId.HasValue, x => x.StationId == input.StationId)
                .WhereIf(input.IsDisplay.HasValue, x => x.IsDisplay == input.IsDisplay)
                .WhereIf(input.DivisionId.HasValue, x => x.Station.DivisionId.Equals(input.DivisionId))
                .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.Station.StationName.Contains(input.Key) || x.GroupName.Contains(input.Key) || x.GroupCode.Contains(input.GroupCode))
                .WhereIf(!input.TypeCode.IsNullOrWhiteSpace(), x => x.TypeCode.Contains(input.TypeCode));
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<GroupInfo> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Station);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<GroupInfo> selector, FilterGroupInfoDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "groupcode asc": selector.OrderBy(x => x.GroupCode); break;
                case "groupcode desc": selector.OrderByDescending(x => x.GroupCode); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
