using Abp.Extensions;
using Abp.UI;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警屏蔽管理
    /// </summary>
    public class AlarmShieldingAppService : BaseAppService<AlarmShielding, AlarmShieldingListDto, AlarmShieldingDetailDto, FilterAlarmShieldingDto, CreateAlarmShieldingDto, UpdateAlarmShieldingDto>, IAlarmShieldingAppService
    {
        const string COD = "cod";

        const string NHN3 = "nhn3";

        const string TP = "tp";

        const string TN = "tn";

        const string PH = "ph";

        private readonly string[] _filterFields = new[] { COD, NHN3, TP, TN, PH };

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        /// <summary>
        /// 
        /// </summary>
        /// <param name="repository"></param>
        /// <param name="basicSensorParameterRepository"></param>
        public AlarmShieldingAppService(IAlarmShieldingRepository repository, IBasicSensorParameterRepository basicSensorParameterRepository) : base(repository)
        {
            _basicSensorParameterRepository = basicSensorParameterRepository;
        }

        /// <summary>
        /// 新建报警屏蔽
        /// </summary>
        public override AlarmShieldingDetailDto Create(CreateAlarmShieldingDto input)
        {
            DateTime now = DateTime.Now;

            // 1、检查“屏蔽结束时间”大于当前时间
            if (input.ShieldingEndTime <= now)
            {
                throw new UserFriendlyException(400, "屏蔽结束时间必须大于当前时间");
            }

            // 2、检查“屏蔽结束时间”大于“屏蔽开始时间”
            if (input.ShieldingEndTime <= input.ShieldingStartTime)
            {
                throw new UserFriendlyException(400, "屏蔽结束时间必须大于屏蔽开始时间");
            }

            // 3、检查屏蔽指标至少一个选择为是
            if (!input.HasCod && !input.HasNh3n && !input.HasTp && !input.HasTn && !input.HasPh)
            {
                throw new UserFriendlyException(400, "屏蔽指标至少选择一个为是");
            }

            var tags = _basicSensorParameterRepository.Where(x => x.IsEnabled && _filterFields.Contains(x.ScadaCode)).ToDictionary(x => x.ScadaCode, x => x);

            var entity = MapToEntity(input);
            entity.ShieldingSubmitTime = now;
            if (entity.HasCod && tags.TryGetValue(COD, out var codTag))
            {
                entity.CodId = codTag.Id;
            }
            if (entity.HasNh3n && tags.TryGetValue(NHN3, out var nh3nTag))
            {
                entity.Nh3nId = nh3nTag.Id;
            }
            if (entity.HasTp && tags.TryGetValue(TP, out var tpTag))
            {
                entity.TpId = tpTag.Id;
            }
            if (entity.HasTn && tags.TryGetValue(TN, out var tnTag))
            {
                entity.TnId = tnTag.Id;
            }
            if (entity.HasPh && tags.TryGetValue(PH, out var phTag))
            {
                entity.PhId = phTag.Id;
            }

            string indicators = GetIndicatorsString(entity);

            entity.ShieldingContent = $"水质超限报警屏蔽报备，厂站：{entity.StationName}，屏蔽出水指标：{indicators}，屏蔽时段：{entity.ShieldingStartTime:yyyy-MM-dd HH:mm} 至 {entity.ShieldingEndTime:yyyy-MM-dd HH:mm}，屏蔽事由：{entity.ShieldingReason}，提交人：{entity.ShieldingSubmitter}，提交时间：{entity.ShieldingSubmitTime:yyyy-MM-dd HH:mm}";

            AlarmShieldingDetailDto dto;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                var newEntity = _repository.Insert(entity);
                dto = this.MapToEntityDetailsDto(newEntity);
                OnCreate(uow, newEntity, input);
                uow.Commit();
            }
            return dto;
        }

        /// <summary>
        /// 解除屏蔽：仅允许在屏蔽期内执行，且不能重复解除
        /// </summary>
        public override AlarmShieldingDetailDto Update(UpdateAlarmShieldingDto input)
        {
            AlarmShielding entity = _repository.Where(a => a.Id.Equals(input.Id)).First();
            if (entity == null)
            {
                throw new UserFriendlyException(404, "记录不存在或者已被删除");
            }
            if (entity.UnshieldSubmitTime.HasValue)
            {
                throw new UserFriendlyException(400, "该记录已解除屏蔽，不允许重复解除");
            }
            DateTime now = DateTime.Now;
            if (now > entity.ShieldingEndTime)
            {
                throw new UserFriendlyException(400, "该记录已过期，不允许解除屏蔽");
            }
            if (input is IVersion versionInput && entity is IVersion versionEntity)
            {
                if (versionInput.Version != versionEntity.Version)
                {
                    throw new UserFriendlyException(404, "该记录版本过旧，无法更新");
                }
            }
            entity.UnshieldSubmitter = input.UnshieldSubmitter;
            entity.UnshieldReason = input.UnshieldReason;
            entity.UnshieldSubmitTime = now;

            string indicators = GetIndicatorsString(entity);

            entity.UnshieldContent = $"解除水质超限报警屏蔽，厂站：{entity.StationName}，屏蔽出水指标：{indicators}，屏蔽时段：{entity.ShieldingStartTime:yyyy-MM-dd HH:mm} 至 {entity.ShieldingEndTime:yyyy-MM-dd HH:mm}，解除事由：{entity.UnshieldReason}，提交人：{entity.UnshieldSubmitter}，提交时间：{entity.UnshieldSubmitTime:yyyy-MM-dd HH:mm}";

            MapToEntity(input, entity);

            AlarmShieldingDetailDto dto;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _repository.Update(entity);
                dto = MapToEntityDetailsDto(entity);
                OnUpdate(uow, entity, input);
                uow.Commit();
            }
            return dto;
        }

        /// <summary>
        /// 获取屏蔽指标的字符串拼接
        /// </summary>
        private string GetIndicatorsString(AlarmShielding entity)
        {
            var indicatorNames = new System.Collections.Generic.List<string>();
            if (entity.HasCod) indicatorNames.Add("化学需氧量");
            if (entity.HasNh3n) indicatorNames.Add("氨氮");
            if (entity.HasTp) indicatorNames.Add("总磷");
            if (entity.HasTn) indicatorNames.Add("总氮");
            if (entity.HasPh) indicatorNames.Add("pH");
            return string.Join("、", indicatorNames);
        }

        /// <summary>
        /// 创建过滤条件（时间区间与 [ShieldingStartTime, ShieldingEndTime] 重叠）
        /// </summary>
        protected override ISelect<AlarmShielding> CreateGetListSelector(FilterAlarmShieldingDto input)
        {
            return _repository.Select
                .WhereIf(input.StationId.HasValue, x => x.StationId == input.StationId)
                .WhereIf(!input.ShieldingReason.IsNullOrWhiteSpace(), x => x.ShieldingReason.Contains(input.ShieldingReason))
                .WhereIf(!input.ShieldingSubmitter.IsNullOrWhiteSpace(), x => x.ShieldingSubmitter.Contains(input.ShieldingSubmitter))
                .WhereIf(input.StartTime.HasValue, x => x.ShieldingEndTime >= input.StartTime)
                .WhereIf(input.EndTime.HasValue, x => x.ShieldingStartTime <= input.EndTime)
                .WhereIf(input.StationIdList != null && input.StationIdList.Any(), x => input.StationIdList.Contains(x.StationId));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        protected override void ApplySorting(ISelect<AlarmShielding> selector, FilterAlarmShieldingDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.ShieldingSubmitTime).OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "shieldingsubmittime asc":
                    selector.OrderBy(x => x.ShieldingSubmitTime).OrderBy(x => x.Id);
                    break;
                case "shieldingsubmittime desc":
                    selector.OrderByDescending(x => x.ShieldingSubmitTime).OrderByDescending(x => x.Id);
                    break;
                case "shieldingstarttime asc":
                    selector.OrderBy(x => x.ShieldingStartTime).OrderBy(x => x.Id);
                    break;
                case "shieldingstarttime desc":
                    selector.OrderByDescending(x => x.ShieldingStartTime).OrderByDescending(x => x.Id);
                    break;
                default:
                    selector.OrderByDescending(x => x.ShieldingSubmitTime).OrderByDescending(x => x.Id);
                    break;
            }
        }
    }
}
