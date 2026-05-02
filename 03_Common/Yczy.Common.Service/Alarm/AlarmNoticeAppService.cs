using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service.Arm
{
    /// <summary>
    /// 报警通知服务
    /// </summary>
    public class AlarmNoticeAppService : ApplicationService, IAlarmNoticeAppService
    {
        private readonly IAlarmNoticeRepository _repository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public AlarmNoticeAppService(IAlarmNoticeRepository repository)
        {
            _repository = repository;
        }

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<AlarmNoticeListDto> GetList(FilterAlarmNoticeDto dto)
        {
            var selector = CreateGetStationListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
                selector.Skip(dto.SkipCount).Take(dto.MaxResultCount);
            }

            List<AlarmNotice> entities = selector.ToList();
            var items = ObjectMapper.Map<List<AlarmNoticeListDto>>(entities);
            return new PagedResultDto<AlarmNoticeListDto>((int)count, items);
        }

        /// <summary>
        /// 获取报警记录数
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public long GetCount(FilterAlarmNoticeDto dto)
        {
            var selector = CreateGetStationListSelector(dto);
            selector.Count(out long count);
            return count;
        }

        /// <summary>
        /// 确认全部数据
        /// </summary>
        /// <returns></returns>
        public bool ConfirmAllData()
        {
            long userId = this.AbpSession.UserId.Value;
            var now = DateTime.Now;
            _repository.UpdateDiy.Where(x => x.IsConfirmed == false).SetDto(new { IsConfirmed = true, ConfirmedUserId = userId, ConfirmedTime = now }).ExecuteAffrows();
            return true;
        }

        /// <summary>
        /// 确认数据
        /// </summary>
        /// <param name="idList"></param>
        /// <returns></returns>
        public bool ConfirmData([FromBody] List<long> idList)
        {
            long userId = this.AbpSession.UserId.Value;
            var now = DateTime.Now;
            _repository.UpdateDiy.Where(x => x.IsConfirmed == false && idList.Contains(x.Id)).SetDto(new { IsConfirmed = true, ConfirmedUserId = userId, ConfirmedTime = now }).ExecuteAffrows();
            return true;
        }

        private ISelect<AlarmNotice> CreateGetStationListSelector(FilterAlarmNoticeDto dto)
        {
            return _repository.Select
                .Include(x => x.ConfirmedUser)
                .WhereIf(!dto.AlarmType.IsNullOrWhiteSpace(), x => x.AlarmType == dto.AlarmType)
                .WhereIf(!dto.AlarmLevel.IsNullOrWhiteSpace(), x => x.AlarmLevel == dto.AlarmLevel)
                .WhereIf(dto.IsConfirmed.HasValue, x => x.IsConfirmed == dto.IsConfirmed)
                .WhereIf(dto.StationId.HasValue, x => x.StationId == dto.StationId)
                .WhereIf(dto.StartTime.HasValue, x => x.Time >= dto.StartTime)
                .WhereIf(dto.EndTime.HasValue, x => x.Time < dto.EndTime);
        }

        private void ApplySorting(ISelect<AlarmNotice> selector, FilterAlarmNoticeDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Time);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "time asc": selector.OrderBy(x => x.Time); break;
                case "time desc": selector.OrderByDescending(x => x.Time); break;
                case "createtime asc": selector.OrderBy(x => x.CreateTime); break;
                case "CreateTime desc": selector.OrderByDescending(x => x.CreateTime); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
