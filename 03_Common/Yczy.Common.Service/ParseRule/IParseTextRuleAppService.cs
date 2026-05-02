using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 解析文本规则服务接口
    /// </summary>
    public interface IParseTextRuleAppService : IBaseAppService<ParseTextRule, ParseRuleListDto, ParseRuleDto, FilterParseRuleDto, CreateParseRuleDto, UpdateParseRuleDto>
    {

    }
}
