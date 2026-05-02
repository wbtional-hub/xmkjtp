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
    /// 传感器服务
    /// </summary>
    public class SensorAppService : BaseAppService<Sensor, SensorListDto, SensorDetailDto, FilterSensorDto, CreateSensorDto, UpdateSensorDto>, ISensorAppService
    {
        const string CACHE_KEY_TEMPLATE = "{0}{1}";

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public SensorAppService(ISensorRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<Sensor> CreateGetListSelector(FilterSensorDto input)
        {
            return _repository.Select.Include(x => x.AlarmRule).Include(X => X.ConstantValueAlarmRule)
                .WhereIf(input.GroupId.HasValue, x => x.GroupId == input.GroupId)
                .WhereIf(input.AlarmRuleId.HasValue, x => x.AlarmRuleId == input.AlarmRuleId)
                .WhereIf(!input.SensorKey.IsNullOrWhiteSpace(), x => x.SensorCode.Contains(input.SensorKey) || x.SensorName.Contains(input.SensorKey))
                .WhereIf(!input.SensorCode.IsNullOrWhiteSpace(), x => x.SensorCode.Contains(input.SensorCode))
                .WhereIf(!input.SensorName.IsNullOrWhiteSpace(), x => x.SensorName.Contains(input.SensorName))
                .WhereIf(input.EnableAlarm.HasValue, x => x.EnableAlarm == input.EnableAlarm)
                .WhereIf(!input.DataType.IsNullOrWhiteSpace(), x => x.DataType == input.DataType)
                .WhereIf(input.IsDisplay.HasValue, x => x.IsDisplay == input.IsDisplay);
        }

        protected override ISelect<Sensor> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.AlarmRule).Include(X=>X.ConstantValueAlarmRule).Include(x => x.Group);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<Sensor> selector, FilterSensorDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "sensorcode asc": selector.OrderBy(x => x.SensorCode); break;
                case "sensorcode desc": selector.OrderByDescending(x => x.SensorCode); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        public override void OnUpdate(IRepositoryUnitOfWork uow, Sensor entity, UpdateSensorDto input)
        {
            string[] cacheKeys = new string[3];
            cacheKeys[0] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.Rule, entity.SensorCode);
            cacheKeys[1] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.Sensor, entity.SensorCode);
            cacheKeys[2] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.ConstantValueRule, entity.SensorCode);
            CacheHelper.Instance.RemoveAll(cacheKeys);
        }

        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            Sensor entity = _repository.Select.Where(x => x.Id == id).First();
            if (entity == null)
            {
                return;
            }
            string[] cacheKeys = new string[3];
            cacheKeys[0] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.Rule, entity.SensorCode);
            cacheKeys[1] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.Sensor, entity.SensorCode);
            cacheKeys[2] = string.Format(CACHE_KEY_TEMPLATE, SharedCachePrefix.ConstantValueRule, entity.SensorCode);
            CacheHelper.Instance.RemoveAll(cacheKeys);
        }

    }
}
