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
    /// 报警规则处理
    /// </summary>
    public class AlarmRuleAppService : BaseAppService<AlarmRule, AlarmRuleListDto, AlarmRuleDetailDto, FilterAlarmRuleDto, CreateAlarmRuleDto, UpdateAlarmRuleDto>, IAlarmRuleAppService
    {
        const string CACHE_KEY_TEMPLATE = "{0}{1}";

        const string ALARM_RULE = "AlarmRule:";

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public AlarmRuleAppService(IAlarmRuleRepository repository, IBasicSensorParameterRepository basicSensorParameterRepository) : base(repository)
        {
            _basicSensorParameterRepository = basicSensorParameterRepository;
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<AlarmRule> CreateGetListSelector(FilterAlarmRuleDto input)
        {
            return _repository.Select
                .WhereIf(!input.AlarmRuleName.IsNullOrWhiteSpace(), x => x.AlarmRuleName.Contains(input.AlarmRuleName))
                .WhereIf(!input.AlarmType.IsNullOrWhiteSpace(), x => x.AlarmType.Equals(input.AlarmType))
                .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled))
                .WhereIf(!input.LimitType.IsNullOrWhiteSpace(), x => x.LimitType.Equals(input.LimitType));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<AlarmRule> selector, FilterAlarmRuleDto input)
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
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public override void OnCreate(IRepositoryUnitOfWork uow, AlarmRule entity, CreateAlarmRuleDto input)
        {
            if (!entity.IsEnabled)
            {
                RemoveAlarmRuleCache(entity.Id);
            }
            else
            {
                SetAlarmRuleCache(entity);
            }
        }

        /// <summary>
        /// 更新
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public override void OnUpdate(IRepositoryUnitOfWork uow, AlarmRule entity, UpdateAlarmRuleDto input)
        {
            if (!entity.IsEnabled)
            {
                RemoveAlarmRuleCache(entity.Id);
            }
            else
            {
                SetAlarmRuleCache(entity);
            }
        }

        /// <summary>
        /// 删除
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="id"></param>
        /// <param name="deletionTime"></param>
        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            RemoveAlarmRuleCache(id);
        }

        /// <summary>
        /// 移除报警规则缓存
        /// </summary>
        /// <param name="alarmRuleId"></param>
        private void RemoveAlarmRuleCache(long alarmRuleId)
        {
            RedisHelper.Del($"{ALARM_RULE}{alarmRuleId}");
            //var sensorCodeList = _basicSensorParameterRepository.Select.Where(x => x.AlarmRuleId == alarmRuleId).ToList(x => x.StandardCode);
            //if (sensorCodeList.Any())
            //{
            //    List<string> cacheKeys = new List<string>();
            //    sensorCodeList.ForEach(x =>
            //    {
            //        cacheKeys.Add(string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.Rule, x));
            //    });
            //    CacheHelper.Instance.RemoveAll(cacheKeys);
            //}
        }

        private void SetAlarmRuleCache(AlarmRule alarmRule)
        {
            RedisHelper.Set($"{ALARM_RULE}{alarmRule.Id}", alarmRule);
        }

        /// <summary>
        /// 获取明细
        /// </summary>
        /// <param name="parameterId"></param>
        /// <returns></returns>
        public AlarmRuleDetailDto GetByParameterId(long parameterId)
        {
            var p = _basicSensorParameterRepository.Get(parameterId);
            if (p == null || !p.AlarmRuleId.HasValue)
            {
                return null;
            }
            var result = this.GetById(p.AlarmRuleId.Value);
            result.ReferenceUpperLimit = p.ReferenceUpperLimit;
            result.ReferenceLowerLimit = p.ReferenceLowerLimit;
            return result;
        }
    }
}
