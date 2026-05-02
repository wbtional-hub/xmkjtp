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
    /// 报警接收人和参数管理
    /// </summary>
    public class AlarmReceiverAndParameterAppService : BaseAppService<AlarmReceiverAndParameter, AlarmReceiverAndParameterListDto, AlarmReceiverAndParameterDto, FilterAlarmReceiverAndParameterDto, CreateAlarmReceiverAndParameterDto, UpdateAlarmReceiverAndParameterDto>, IAlarmReceiverAndParameterAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        public AlarmReceiverAndParameterAppService(IAlarmReceiverAndParameterRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<AlarmReceiverAndParameter> CreateGetListSelector(FilterAlarmReceiverAndParameterDto input)
        {
            return _repository.Select.Include(x => x.Receiver).Include(x => x.Parameter).Include(x => x.Parameter.StructureType).Include(x => x.Parameter.Station)
                .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.Parameter.NoteName.Contains(input.Key))
                .WhereIf(input.StationId.HasValue, x => x.Parameter.StationId.Equals(input.StationId))
                .WhereIf(input.AlarmReceiverId.HasValue, x => x.AlarmReceiverId.Equals(input.AlarmReceiverId))
                .WhereIf(input.ParameterId.HasValue, x => x.ParameterId.Equals(input.ParameterId))
                .WhereIf(input.ReceiveLevelOneAlarm.HasValue, x => x.ReceiveLevelOneAlarm.Equals(input.ReceiveLevelOneAlarm))
                .WhereIf(input.ReceiveLevelTwoAlarm.HasValue, x => x.ReceiveLevelTwoAlarm.Equals(input.ReceiveLevelTwoAlarm))
                .WhereIf(input.ReceiveLevelThreeAlarm.HasValue, x => x.ReceiveLevelThreeAlarm.Equals(input.ReceiveLevelThreeAlarm));
        }

        /// <summary>
        /// 获取明细
        /// </summary>
        /// <returns></returns>
        protected override ISelect<AlarmReceiverAndParameter> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Receiver).Include(x => x.Parameter).Include(x => x.Parameter.StructureType).Include(x => x.Parameter.Station);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<AlarmReceiverAndParameter> selector, FilterAlarmReceiverAndParameterDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.Parameter.SerialNumber).OrderBy(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "serialnumber asc": selector.OrderBy(x => x.Parameter.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.Parameter.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 创建时间
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public override void OnCreate(IRepositoryUnitOfWork uow, AlarmReceiverAndParameter entity, CreateAlarmReceiverAndParameterDto input)
        {
            DeleteCache(entity.ParameterId);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public override void OnUpdate(IRepositoryUnitOfWork uow, AlarmReceiverAndParameter entity, UpdateAlarmReceiverAndParameterDto input)
        {
            DeleteCache(entity.ParameterId);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="id"></param>
        /// <param name="deletionTime"></param>
        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            AlarmReceiverAndParameter entity = _repository.Select.Where(x => x.Id == id).First();
            if (entity != null)
            {
                DeleteCache(entity.ParameterId);
            }
        }

        private void DeleteCache(long parameterId)
        {
            string pattern = $"Phone:{parameterId}:*";
            string[] keys = RedisHelper.Keys(pattern);
            foreach (string key in keys)
            {
                RedisHelper.Del(key);
            }
        }
    }
}
