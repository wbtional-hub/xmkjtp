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
    /// 解析规则服务
    /// </summary>
    public class ParseValueRuleAppService : BaseAppService<ParseValueRule, ParseRuleListDto, ParseRuleDto, FilterParseRuleDto, CreateParseRuleDto, UpdateParseRuleDto>, IParseValueRuleAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public ParseValueRuleAppService(IParseValueRuleRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<ParseValueRule> CreateGetListSelector(FilterParseRuleDto input)
        {
            return _repository.Select
                .WhereIf(!input.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Name));
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<ParseValueRule> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<ParseValueRule> selector, FilterParseRuleDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "name asc": selector.OrderBy(x => x.Name); break;
                case "name desc": selector.OrderByDescending(x => x.Name); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
