using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 用户和站点
    /// </summary>
    public class UserAndStationAppService : BaseAppService<UserAndStation, UserAndStationListDto, UserAndStationDetailDto, FilterUserAndStationDto, CreateUserAndStationDto, UpdateUserAndStationDto>, IUserAndStationAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public UserAndStationAppService(IUserAndStationRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建获取明细Selector
        /// </summary>
        /// <returns></returns>
        protected override ISelect<UserAndStation> CreateGetByIdSelector()
        {
            return _repository.Select
                .Include(x => x.Station)
                .Include(x => x.Group);
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<UserAndStation> CreateGetListSelector(FilterUserAndStationDto input)
        {
            return _repository.Select
                .Include(x => x.Station)
                .Include(x => x.Group)
                .WhereIf(input.UserId.HasValue, x => x.UserId.Equals(input.UserId))
                .WhereIf(input.StationId.HasValue, x => x.UserId.Equals(input.StationId))
                .WhereIf(input.GroupId.HasValue, x => x.UserId.Equals(input.GroupId));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<UserAndStation> selector, FilterUserAndStationDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.Group.GroupCode);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "groupcode asc": selector.OrderBy(x => x.Group.GroupCode); break;
                case "groupcode desc": selector.OrderByDescending(x => x.Group.GroupCode); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }


        public bool Save(SaveUserAndStationDto dto)
        {
            if (dto == null || dto.Data == null)
            {
                throw new ArgumentNullException("参数data不能为空");
            }
            if (!dto.Data.Any())
            {
                _repository.Delete(x => x.UserId == dto.UserId);
                return true;
            }

            dto.Data.ForEach(x =>
            {
                x.UserId = dto.UserId;
            });

            List<UserAndStation> list = ObjectMapper.Map<List<UserAndStation>>(dto.Data);
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _repository.Delete(x => x.UserId == dto.UserId);
                _repository.Insert(list);
                uow.Commit();
            }
            CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.Phone);
            CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.WeChat);
            return true;
        }
    }
}
