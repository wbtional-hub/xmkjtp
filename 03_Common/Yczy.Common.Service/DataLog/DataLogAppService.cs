using Abp.Application.Services;
using Abp.Dependency;
using Abp.Extensions;
using FreeSql;
using System;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 数据日志服务
    /// </summary>
    public class DataLogAppService : BaseAppService<DataLog, DataLogListDto, DataLogDto, FilterDataLogDto, CreateDataLogDto, UpdateDataLogDto>, IDataLogAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public DataLogAppService(IDataLogRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<DataLog> CreateGetListSelector(FilterDataLogDto input)
        {
            return _repository.Select
                .WhereIf(!input.DataTable.IsNullOrWhiteSpace(), x => x.DataTable.Contains(input.DataTable))
                .WhereIf(input.DataId.HasValue, x => x.DataId == input.DataId.Value)
                .WhereIf(input.IsLatest.HasValue, x => x.IsLatest == input.IsLatest.Value)
                .WhereIf(input.OperatorUserId.HasValue, x => x.OperatorUserId == input.OperatorUserId.Value)
                .WhereIf(input.OperationTime.HasValue, x => x.OperationTime == input.OperationTime.Value)
                .WhereIf(!input.OperationType.IsNullOrWhiteSpace(), x => x.OperationType == input.OperationType)
                .WhereIf(!input.OperationTerminal.IsNullOrWhiteSpace(), x => x.OperationTerminal == input.OperationTerminal);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<DataLog> selector, FilterDataLogDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "operationtime asc": selector.OrderBy(x => x.OperationTime); break;
                case "operationtime desc": selector.OrderByDescending(x => x.OperationTime); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 正在删除
        /// </summary>
        /// <param name="uow">工作单元</param>
        /// <param name="id">主键Id</param>
        /// <param name="deletionTime">删除时间</param>
        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            /*
            IOtherRepository _otherRepository = IocManager.Instance.Resolve<IOtherRepository>();
            _otherRepository.UnitOfWork = uow;
            _otherRepository.UpdateDiy
                .Set(a => a.IsDeleted, true)
                .Set(a => a.DeleterUserId, this.AbpSession.UserId.Value)
                .Set(a => a.DeletionTime, deletionTime)
                .Where(a => a.DataLogId == id).ExecuteAffrows();
            */
        }

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public override DataLogDto Create(CreateDataLogDto input)
        {
            return null;
        }
    }
}
