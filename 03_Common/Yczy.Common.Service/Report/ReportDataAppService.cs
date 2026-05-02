using Abp.Application.Services;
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
    /// 报表数据
    /// </summary>
    public class ReportDataAppService : BaseAppService<ReportData, ReportDataListDto, ReportDataDto, FilterReportDataDto, CreateReportDataDto, UpdateReportDataDto>, IReportDataAppService
    {
        private readonly ISnowflakeId _snowflakeId;

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        /// <param name="snowflakeId"></param>
        /// <param name="basicSensorParameterRepository"></param>
        public ReportDataAppService(IReportDataRepository repository, ISnowflakeId snowflakeId, IBasicSensorParameterRepository basicSensorParameterRepository) : base(repository)
        {
            _snowflakeId = snowflakeId;
            _basicSensorParameterRepository = basicSensorParameterRepository;
        }

        /// <summary>
        /// 批量创建
        /// </summary>
        /// <param name="list"></param>
        public void BatchCreate(List<CreateReportDataDto> list)
        {
            if (list == null || !list.Any())
            {
                return;
            }
            //批量插入前先删除数据的id
            var clientCode = list.First().ClientCode;
            var idList = list.Select(x => x.DataId);
            //批量插入
            List<ReportData> result = new List<ReportData>();
            var now = DateTime.Now;
            foreach (var item in list)
            {
                if (item.ClientCode.IsNullOrWhiteSpace() || item.TagCode.IsNullOrWhiteSpace())
                {
                    continue;
                }
                var entity = MapToEntity(item);
                entity.Id = _snowflakeId.NewId();
                entity.ReportingTime = now;
                entity.SyncStatus = 0;
                Process(item.ClientCode, item.TagCode, ref entity);
                result.Add(entity);
            }
            //工作单元提交
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _repository.Orm.Delete<ReportData>().Where(x => x.ClientCode == clientCode && idList.Contains(x.DataId)).ExecuteAffrows();
                _repository.Insert(result);
                uow.Commit();
            }
        }

        private void Process(string clientCode, string tagCode, ref ReportData reportData)
        {
            var entity = _basicSensorParameterRepository.Select.Include(x => x.Station).Where(x => x.Station.ScadaCode == clientCode && x.ScadaCode == tagCode).ToOne();
            if (entity != null)
            {
                reportData.StationId = entity.StationId;
                reportData.ParameterId = entity.Id;
            }
        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<ReportData> CreateGetListSelector(FilterReportDataDto input)
        {
            return _repository.Select
               .WhereIf(input.StationId.HasValue, x => x.StationId == input.StationId);
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<ReportData> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<ReportData> selector, FilterReportDataDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.CreationTime);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "creationtime asc": selector.OrderBy(x => x.CreationTime); break;
                case "creationtime desc": selector.OrderByDescending(x => x.CreationTime); break;
                case "stationid asc": selector.OrderBy(x => x.StationId); break;
                case "stationid desc": selector.OrderByDescending(x => x.StationId); break;
                case "collectiontime asc": selector.OrderBy(x => x.CollectionTime); break;
                case "collectiontime desc": selector.OrderByDescending(x => x.CollectionTime); break;
                default: selector.OrderByDescending(x => x.CreationTime); break;
            }
        }
    }
}
