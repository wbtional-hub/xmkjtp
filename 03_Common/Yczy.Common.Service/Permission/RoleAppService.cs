using Abp.Application.Services.Dto;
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
    /// 角色管理服务
    /// </summary>
    public class RoleAppService : BaseAppService<Role, RoleListDto, RoleDto, FilterRoleDto, CreateRoleDto, UpdateRoleDto>, IRoleAppService
    {
        private readonly IUserAndRoleRepository _userAndRoleRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        /// <param name="userAndRoleRepository"></param>
        public RoleAppService(IRoleRepository repository, IUserAndRoleRepository userAndRoleRepository) : base(repository)
        {
            _userAndRoleRepository = userAndRoleRepository;
        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<Role> CreateGetListSelector(FilterRoleDto input)
        {
            return _repository.Select
                .WhereIf(input.IsDefault.HasValue, x => x.IsDefault == input.IsDefault.Value)
                .WhereIf(input.IsStatic.HasValue, x => x.IsStatic == input.IsStatic.Value)
                .WhereIf(input.IsPublic.HasValue, x => x.IsPublic == input.IsPublic.Value)
                .WhereIf(!input.Code.IsNullOrWhiteSpace(), x => x.Code.Contains(input.Code))
                .WhereIf(!input.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Name))
                .WhereIf(input.UserId.HasValue, x => _userAndRoleRepository.Select.Where(y => y.UserId == input.UserId && y.RoleId == x.Id).Any());
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<Role> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<Role> selector, FilterRoleDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                case "name asc": selector.OrderBy(x => x.Name); break;
                case "name desc": selector.OrderByDescending(x => x.Name); break;
                default: selector.OrderBy(x => x.SerialNumber); break;
            }
        }

        /// <summary>
        /// 获取用户的角色信息
        /// </summary>
        /// <param name="userId">用户Id</param>
        /// <returns></returns>
        public ListResultDto<RoleListDto> GetListByUserId(long userId)
        {
            ListResultDto<RoleListDto> list = new ListResultDto<RoleListDto>();
            List<Role> roleList = _repository.Select.OrderBy(x => x.SerialNumber).ToList();
            if (roleList.Count < 1)
            {
                return list;
            }
            List<RoleListDto> dto = MapToEntityListDto(roleList);
            List<long> roleIdList = _userAndRoleRepository.Select.Where(y => y.UserId == userId).ToList(x => x.RoleId);
            dto.RemoveAll(x => !roleIdList.Contains(x.Id));
            dto.ForEach(x => x.Checkbox = true);
            list.Items = dto;
            return list;
        }

        /// <summary>
        /// 获取所有用户的角色信息
        /// </summary>
        /// <param name="userId">用户Id</param>
        /// <returns></returns>
        public List<RoleMainDto> GetAllListByUserId(long userId)
        {
            List<RoleMainDto> result = new List<RoleMainDto>();
            List<Role> roleList = _repository.Select.OrderBy(x => x.SerialNumber).ToList();
            if (roleList.Count < 1)
            {
                return result;
            }
            result = this.ObjectMapper.Map<List<RoleMainDto>>(roleList);
            List<long> roleIdList = _userAndRoleRepository.Select.Where(y => y.UserId == userId).ToList(x => x.RoleId);
            result.ForEach(x =>
            {
                x.Checkbox = roleIdList.Contains(x.Id);
            });
            return result;
        }
    }
}
