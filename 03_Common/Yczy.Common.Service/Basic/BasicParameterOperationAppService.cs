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
    /// 参数操作
    /// </summary>
    public class BasicParameterOperationAppService : BaseAppService<BasicParameterOperation, BasicParameterOperationListDto, BasicParameterOperationDto, FilterBasicParameterOperationDto, CreateBasicParameterOperationDto, UpdateBasicParameterOperationDto>, IBasicParameterOperationAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicParameterOperationAppService(IBasicParameterOperationRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicParameterOperation> CreateGetListSelector(FilterBasicParameterOperationDto input)
        {
            return _repository.Select.Include(x => x.Parameter)
               .WhereIf(input.ParameterId.HasValue, x => x.ParameterId == input.ParameterId);
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicParameterOperation> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Parameter);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicParameterOperation> selector, FilterBasicParameterOperationDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.ParameterId).OrderBy(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderBy(x => x.ParameterId).OrderBy(x => x.SerialNumber); break;
            }
        }
    }
}
