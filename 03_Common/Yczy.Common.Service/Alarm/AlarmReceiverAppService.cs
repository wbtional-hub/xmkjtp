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
    /// 报警接收人管理
    /// </summary>
    public class AlarmReceiverAppService : BaseAppService<AlarmReceiver, AlarmReceiverListDto, AlarmReceiverDto, FilterAlarmReceiverDto, CreateAlarmReceiverDto, UpdateAlarmReceiverDto>, IAlarmReceiverAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        public AlarmReceiverAppService(IAlarmReceiverRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<AlarmReceiver> CreateGetListSelector(FilterAlarmReceiverDto input)
        {
            return _repository.Select
                 .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.RealName.Contains(input.Key) || x.Phone.Contains(input.Key) || x.Unit.Contains(input.Key))
                 .WhereIf(!input.RealName.IsNullOrWhiteSpace(), x => x.RealName.Contains(input.RealName))
                 .WhereIf(!input.Phone.IsNullOrWhiteSpace(), x => x.Phone.Contains(input.Phone))
                 .WhereIf(!input.Unit.IsNullOrWhiteSpace(), x => x.Unit.Contains(input.Unit))
                 .WhereIf(input.UnitList != null && input.UnitList.Any(), x => input.UnitList.Contains(x.Unit))
                 .WhereIf(input.ExcludedId.HasValue, x => x.Id != input.ExcludedId.Value)
                 .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<AlarmReceiver> selector, FilterAlarmReceiverDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber).OrderBy(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
