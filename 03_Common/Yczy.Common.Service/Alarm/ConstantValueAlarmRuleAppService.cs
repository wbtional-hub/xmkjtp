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
    /// 恒值报警规则服务
    /// </summary>
    public class ConstantValueAlarmRuleAppService : BaseAppService<ConstantValueAlarmRule, ConstantValueAlarmRuleListDto, ConstantValueAlarmRuleDetailDto, FilterConstantValueAlarmRuleDto, CreateConstantValueAlarmRuleDto, UpdateConstantValueAlarmRuleDto>, IConstantValueAlarmRuleAppService
    {
        const string CACHE_KEY_TEMPLATE = "{0}{1}";

        private readonly ISensorRepository _sensorRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public ConstantValueAlarmRuleAppService(IConstantValueAlarmRuleRepository repository, ISensorRepository sensorRepository) : base(repository)
        {
            _sensorRepository = sensorRepository;
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<ConstantValueAlarmRule> CreateGetListSelector(FilterConstantValueAlarmRuleDto input)
        {
            return _repository.Select
                .WhereIf(!input.AlarmRuleName.IsNullOrWhiteSpace(), x => x.AlarmRuleName.Contains(input.AlarmRuleName))
                .WhereIf(!input.AlarmType.IsNullOrWhiteSpace(), x => x.AlarmType.Equals(input.AlarmType))
                .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<ConstantValueAlarmRule> selector, FilterConstantValueAlarmRuleDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber).OrderBy(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "alarmrulename asc": selector.OrderBy(x => x.AlarmRuleName); break;
                case "alarmrulename desc": selector.OrderByDescending(x => x.AlarmRuleName); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.SerialNumber); break;
            }
        }

        public override void OnUpdate(IRepositoryUnitOfWork uow, ConstantValueAlarmRule entity, UpdateConstantValueAlarmRuleDto input)
        {
            RemoveConstantValueAlarmRuleCache(entity.Id);
        }

        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            RemoveConstantValueAlarmRuleCache(id);
        }

        /// <summary>
        /// 移除报警规则缓存
        /// </summary>
        /// <param name="alarmRuleId"></param>
        private void RemoveConstantValueAlarmRuleCache(long alarmRuleId)
        {
            var sensorCodeList = _sensorRepository.Select.Where(x => x.ConstantValueAlarmRuleId == alarmRuleId).ToList(x => x.SensorCode);
            if (sensorCodeList.Any())
            {
                List<string> cacheKeys = new List<string>();
                sensorCodeList.ForEach(x =>
                {
                    cacheKeys.Add(string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.ConstantValueRule, x));
                });
                CacheHelper.Instance.RemoveAll(cacheKeys);
            }
        }
    }
}
