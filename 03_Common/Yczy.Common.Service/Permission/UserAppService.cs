using Abp.Extensions;
using Abp.UI;
using Abp;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;
using Abp.Dependency;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 用户服务接口
    /// </summary>
    public class UserAppService : BaseAppService<User, UserListDto, UserDto, FilterUserDto, CreateUserDto, UpdateUserDto>, IUserAppService
    {
        const string KEY = "DYYUoaL2htRFkUrmvd2xmy6042t6YxG1";

        private const string CAPTCHA_COOKIE_NAME = "_c";

        private readonly RSACrypt _rsa = new RSACrypt();

        private readonly IUserRepository _userRepository;

        private readonly IUserAndRoleRepository _userAndRoleRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="userRepository">用户仓储</param>
        /// <param name="userAndRoleRepository">用户和角色仓储</param>
        public UserAppService(IUserRepository userRepository, IUserAndRoleRepository userAndRoleRepository) : base(userRepository)
        {
            _userRepository = userRepository;
            _userAndRoleRepository = userAndRoleRepository;
        }

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public override UserDto Create(CreateUserDto input)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            var entity = MapToEntity(input);
            entity.Id = snowflakeId.NewId();
            entity.NormalizedUserName = entity.UserName.ToUpper();
            entity.NormalizedEmail = entity.Email.ToUpper();
            entity.EmailConfirmed = false;
            entity.PhoneNumberConfirmed = false;
            input.Password = _rsa.Decrypt(input.Password);
            entity.PasswordHash = Encrypt.AesEncrypt(input.Password, KEY);
            entity.AccessFailedCount = 0;

            UserDto dto = null;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _userAndRoleRepository.UnitOfWork = uow;

                var newEntity = _repository.Insert(entity);
                dto = MapToEntityDetailsDto(newEntity);
                input.RoleIdList.ForEach(x =>
                {
                    UserAndRole userAndRole = new UserAndRole();
                    userAndRole.Id = snowflakeId.NewId();
                    userAndRole.UserId = entity.Id;
                    userAndRole.RoleId = x;
                    _userAndRoleRepository.Insert(userAndRole);
                });
                uow.Commit();
            }
            return dto;
        }

        /// <summary>
        /// 注册
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public bool Register(RegisterUserDto input)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            User entity = this.ObjectMapper.Map<User>(input); //MapToEntity(input);
            entity.Id = snowflakeId.NewId();
            entity.NormalizedUserName = entity.UserName.ToUpper();
            entity.NormalizedEmail = entity.Email.ToUpper();
            entity.EmailConfirmed = false;
            entity.PhoneNumberConfirmed = false;
            input.Password = _rsa.Decrypt(input.Password);
            entity.PasswordHash = Encrypt.AesEncrypt(input.Password, KEY);
            entity.AccessFailedCount = 0;
            entity.LockoutEnabled = true;

            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _userAndRoleRepository.UnitOfWork = uow;
                var newEntity = _repository.Insert(entity);
                UserAndRole userAndRole = new UserAndRole();
                userAndRole.Id = snowflakeId.NewId();
                userAndRole.UserId = entity.Id;
                userAndRole.RoleId = 162499695208435712;
                _userAndRoleRepository.Insert(userAndRole);
                uow.Commit();
            }
            return true;
        }

        /// <summary>
        /// 更新
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public override UserDto Update(UpdateUserDto input)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            User entity = _repository.Where(a => a.Id.Equals(input.Id)).First();
            if (entity == null)
            {
                throw new UserFriendlyException(404, "记录不存在或者已被删除");
            }
            string oldPhoneNumber = entity.PhoneNumber;
            MapToEntity(input, entity);
            entity.NormalizedUserName = entity.UserName.ToUpper();
            entity.NormalizedEmail = entity.Email.ToUpper();

            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _userAndRoleRepository.UnitOfWork = uow;

                _repository.Update(entity);
                _userAndRoleRepository.Delete(x => x.UserId == entity.Id);
                input.RoleIdList.ForEach(x =>
                {
                    UserAndRole userAndRole = new UserAndRole();
                    userAndRole.Id = snowflakeId.NewId();
                    userAndRole.UserId = entity.Id;
                    userAndRole.RoleId = x;
                    _userAndRoleRepository.Insert(userAndRole);
                });
                uow.Commit();
            }

            if (oldPhoneNumber != entity.PhoneNumber) {
                CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.Phone);
            }

            return MapToEntityDetailsDto(entity);
        }


        /// <summary>
        /// 删除用户
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="id"></param>
        /// <param name="deletionTime"></param>
        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            IUserAndStationRepository repository = IocManager.Instance.Resolve<IUserAndStationRepository>();
            repository.UnitOfWork = uow;
            repository.Delete(x => x.UserId == id);

            CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.Phone);
            CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.WeChat);
        }

        /// <summary>
        /// 创建获取列表选择器
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<User> CreateGetListSelector(FilterUserDto input)
        {
            return _repository.Select.Include(x => x.Organization)
                 .WhereIf(input.OrganizationId.HasValue, x => x.OrganizationId == input.OrganizationId)
                 .WhereIf(!input.Name.IsNullOrWhiteSpace(), x => x.UserName.Contains(input.Name) || x.RealName.Contains(input.Name))
                 .WhereIf(!input.Email.IsNullOrWhiteSpace(), x => x.Email.Contains(input.Email))
                 .WhereIf(input.LockoutEnabled.HasValue, x => x.LockoutEnabled == input.LockoutEnabled.Value)
                 .WhereIf(!input.PhoneNumber.IsNullOrWhiteSpace(), x => x.PhoneNumber.Contains(input.PhoneNumber))
                 .WhereIf(input.RoleId.HasValue, x => _userAndRoleRepository.Select.Where(y => y.UserId == x.Id && y.RoleId == input.RoleId).Any());
        }

        /// <summary>
        /// 创建获取明细选择器
        /// </summary>
        /// <returns></returns>
        protected override ISelect<User> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Organization);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<User> selector, FilterUserDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "creationtime asc": selector.OrderBy(x => x.CreationTime); break;
                case "creationtime desc": selector.OrderByDescending(x => x.CreationTime); break;
                case "lastmodificationtime asc": selector.OrderBy(x => x.LastModificationTime).OrderBy(x => x.CreationTime); break;
                case "lastmodificationtime desc": selector.OrderByDescending(x => x.LastModificationTime).OrderByDescending(x => x.CreationTime); break;
                case "username asc": selector.OrderBy(x => x.UserName); break;
                case "username desc": selector.OrderByDescending(x => x.UserName); break;
                case "realname asc": selector.OrderBy(x => x.RealName); break;
                case "realname desc": selector.OrderByDescending(x => x.RealName); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 是否存在用户名
        /// </summary>
        /// <param name="tenantId">租户Id</param>
        /// <param name="excludedId">排除的Id</param>
        /// <param name="userName">用户名</param>
        /// <returns></returns>
        public bool ExistUserName(long? tenantId, long? excludedId, string userName)
        {
            using (_userRepository.DataFilter.Disable("Tenant"))
            {
                long count = _userRepository.Select
                    .Where(x => x.TenantId == tenantId)
                    .WhereIf(excludedId.HasValue, x => x.Id != excludedId.Value)
                    .Where(x => x.NormalizedUserName == userName.Trim().ToUpper())
                    .Count();
                return count > 0;
            }
        }

        /// <summary>
        /// 是否存在邮箱
        /// </summary>
        /// <param name="tenantId">租户Id</param>
        /// <param name="excludedId">排除的Id</param>
        /// <param name="email">邮箱</param>
        /// <returns></returns>
        public bool ExistEmail(long? tenantId, long? excludedId, string email)
        {
            using (_userRepository.DataFilter.Disable("Tenant"))
            {
                long count = _userRepository.Select
                    .Where(x => x.TenantId == tenantId)
                    .WhereIf(excludedId.HasValue, x => x.Id != excludedId.Value)
                    .Where(x => x.NormalizedEmail == email.Trim().ToUpper())
                    .Count();
                return count > 0;
            }
        }

        /// <summary>
        /// 是否存在电话号码
        /// </summary>
        /// <param name="tenantId"></param>
        /// <param name="excludedId"></param>
        /// <param name="phoneNumber"></param>
        /// <returns></returns>
        public bool ExistPhoneNumber(long? tenantId, long? excludedId, string phoneNumber)
        {
            using (_userRepository.DataFilter.Disable("Tenant"))
            {
                long count = _userRepository.Select
                    .Where(x => x.TenantId == tenantId)
                    .WhereIf(excludedId.HasValue, x => x.Id != excludedId.Value)
                    .Where(x => x.PhoneNumber == phoneNumber.Trim().ToUpper())
                    .Count();
                return count > 0;
            }
        }

        /// <summary>
        /// 获取密码
        /// </summary>
        /// <param name="tenantId">租户Id</param>
        /// <param name="id">用户Id</param>
        /// <returns></returns>
        public string GetPassword(long? tenantId, long id)
        {
            using (_userRepository.DataFilter.Disable("Tenant"))
            {
                string password = _userRepository.Select
                    .Where(x => x.TenantId == tenantId)
                    .Where(x => x.Id == id)
                    .ToOne<string>(x => x.PasswordHash);
                return password;
            }
        }

        /// <summary>
        /// 更新登录失败信息
        /// </summary>
        /// <param name="tenantId">租户Id</param>
        /// <param name="id">主键Id</param>
        /// <param name="accessFailedCount">登录失败次数</param>
        /// <param name="lockoutEnd">锁定日期</param>
        /// <param name="lockoutEnabled">是否锁定</param>
        public void UpdateAccessFailedInfo(long? tenantId, long id, int accessFailedCount, DateTime? lockoutEnd, bool? lockoutEnabled)
        {
            using (_userRepository.DataFilter.Disable("Tenant"))
            {
                _userRepository.UpdateDiy
                    .SetIf(lockoutEnabled.HasValue, a => a.LockoutEnabled, lockoutEnabled)
                    .Set(a => a.AccessFailedCount, accessFailedCount)
                    .Set(a => a.LockoutEnd, lockoutEnd)
                    .Where(x => x.TenantId == tenantId)
                    .Where(x => x.Id == id)
                    .ExecuteAffrows();
            }
        }

        /// <summary>
        /// 根据关键值查询用户
        /// </summary>
        /// <param name="key"></param>
        /// <returns></returns>
        public User GetByKey(string key)
        {
            return _repository.Select.Where(x => x.UserName == key || x.Email == key || x.PhoneNumber == key).ToOne();
        }

        /// <summary>
        /// 验证
        /// </summary>
        /// <param name="username"></param>
        /// <param name="password"></param>
        /// <param name="code"></param>
        private void Validate(string username, string password, string code)
        {
            if (string.IsNullOrEmpty(username) || string.IsNullOrEmpty(password))
            {
                throw new UserFriendlyException("用户名和密码不能为空");
            }

            code = code.Trim().ToLower();
            //移动端传值不校验
            if (!code.Equals("client"))
            {
                string captcha = HttpContext.Current.Request.Cookies[CAPTCHA_COOKIE_NAME].Value;
                if (string.IsNullOrEmpty(code) || string.IsNullOrEmpty(captcha))
                {
                    throw new UserFriendlyException("验证码不能为空");
                }
                captcha = Encrypt.AesDecrypt(captcha);
                var index = captcha.IndexOf(",");
                captcha = captcha.Substring(0, index);
                if (code.ToLower() != captcha.ToLower())
                {
                    throw new UserFriendlyException("验证码不正确");
                }
            }
            password = _rsa.Decrypt(password);
            User model = GetByKey(username);
            if (model == null)
            {
                throw new UserFriendlyException("用户名或密码有误，请重试");
            }
            string pwd = GetPassword(model.TenantId, model.Id);
            if (pwd != password)
            {
                throw new UserFriendlyException("用户名或密码有误，请重试");
            }
            if (model.LockoutEnabled)
            {
                throw new UserFriendlyException("当前用户被禁用");
            }
            AuthManager.Login(model.UserName, model.RealName, model.Id.ToString(), model.TenantId.HasValue ? model.TenantId.Value.ToString() : string.Empty);
            //登录成功，删除验证码Cookie
            HttpContext.Current.Response.Cookies[CAPTCHA_COOKIE_NAME].Expires = DateTime.Now.AddDays(-1);
        }

        /// <summary>
        /// 检查设施代码是否重复
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool CheckNotExist(CheckUserNameDto dto)
        {
            return _repository.Select
                .WhereIf(!dto.OriginalValue.IsNullOrWhiteSpace(), x => x.UserName == dto.OriginalValue.Trim())
                .WhereIf(dto.Id.HasValue, x => x.Id != dto.Id.Value)
                .Count() == 0;
        }

        /// <summary>
        /// 修改密码
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool? ChangePassword(ChangePasswordDto dto)
        {
            var user = _userRepository.Select.Where(x => x.Id == dto.Id).ToOne();
            if (user == null)
            {
                return null;
            }

            dto.OldPassword = _rsa.Decrypt(dto.OldPassword);
            if (Encrypt.AesDecrypt(user.PasswordHash, KEY) != dto.OldPassword)
            {
                return false;
            }
            dto.NewPassword = Encrypt.AesEncrypt(_rsa.Decrypt(dto.NewPassword), KEY);
            int count = _userRepository.UpdateDiy.Set(x => x.PasswordHash == dto.NewPassword).Where(x => x.Id == dto.Id).ExecuteAffrows();
            return count > 0;
        }

        /// <summary>
        /// 锁定
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public bool? Lockout(long id)
        {
            var user = _userRepository.Select.Where(x => x.Id == id).ToOne();
            if (user == null)
            {
                return null;
            }
            int count = _userRepository.UpdateDiy.Set(x => x.LockoutEnabled == true).Set(x => x.LockoutEnd == DateTime.Now).Where(x => x.Id == id).ExecuteAffrows();
            return count > 0;
        }

        /// <summary>
        /// 取消锁定
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public bool? Unlock(long id)
        {
            var user = _userRepository.Select.Where(x => x.Id == id).ToOne();
            if (user == null)
            {
                return null;
            }
            int count = _userRepository.UpdateDiy.Set(x => x.LockoutEnabled == false).Set(x => x.LockoutEnd == null).Where(x => x.Id == id).ExecuteAffrows();
            return count > 0;
        }

        /// <summary>
        /// 获取当前用户信息
        /// </summary>
        /// <returns></returns>
        public UserDto GetCurrentUser()
        {
            User user = _repository.Select.Where(x => x.Id == this.AbpSession.UserId.Value).ToOne();
            return this.ObjectMapper.Map<UserDto>(user);
        }

        /// <summary>
        /// 更新当前用户信息
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool UpdateCurrentUser(UpdateCurrentUserDto dto)
        {
            if (_repository.Select.Where(x => x.Id != this.AbpSession.UserId.Value && x.PhoneNumber == dto.PhoneNumber).Count() > 0)
            {
                throw new UserFriendlyException("手机号已经存在", "手机号已经被使用，请输入新的号码");
            }
            if (_repository.Select.Where(x => x.Id != this.AbpSession.UserId.Value && x.Email == dto.Email).Count() > 0)
            {
                throw new UserFriendlyException("邮箱地址已经存在", "邮箱地址已经被使用，请输入新的邮箱地址");
            }
            _repository.UpdateDiy
                .Set(x => x.RealName == dto.RealName.Trim())
                .Set(x => x.PhoneNumber == dto.PhoneNumber.Trim())
                .Set(x => x.Email == dto.Email.Trim())
                .Where(x => x.Id == this.AbpSession.UserId.Value)
                .ExecuteAffrows();
            return true;
        }

        /// <summary>
        /// 设置明细Dto
        /// </summary>
        /// <param name="dto"></param>
        protected override void SetDetailsDto(UserDto dto)
        {
            IRoleAppService roleService = IocManager.Instance.Resolve<IRoleAppService>();
            dto.RoleList = roleService.GetAllListByUserId(dto.Id);
        }

        /// <summary>
        /// 更新当前用户的微信OpenId
        /// </summary>
        /// <param name="code">微信code</param>
        /// <returns></returns>
        public bool UpdateWechatOpenId(string code)
        {
            if (code.IsNullOrWhiteSpace())
            {
                throw new UserFriendlyException("参数code不能为空");
            }
            IWechatManager manager = IocManager.Instance.Resolve<IWechatManager>();
            string openId = manager.GetOpenId(code);
            if (openId.IsNullOrWhiteSpace())
            {
                throw new UserFriendlyException("参数openId不能为空");
            }
            _repository.UpdateDiy
                .Set(x => x.WechatOpenId == openId)
                .Where(x => x.Id == this.AbpSession.UserId.Value)
                .ExecuteAffrows();

            CacheHelper.Instance.RemoveByPrefix(SharedCachePrefix.WeChat);
            return true;
        }
    }
}
