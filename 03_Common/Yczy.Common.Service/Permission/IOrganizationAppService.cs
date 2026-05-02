using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 组织服务接口
    /// </summary>
    public interface IOrganizationAppService : IBaseAppService<Organization, OrganizationListDto, OrganizationDto, FilterOrganizationDto, CreateOrganizationDto, UpdateOrganizationDto>
    {

    }
}