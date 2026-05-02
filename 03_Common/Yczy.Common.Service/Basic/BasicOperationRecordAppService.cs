using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 
    /// </summary>
    public class BasicOperationRecordAppService : BaseAppService<BasicOperationRecord, BasicOperationRecordListDto, BasicOperationRecordDto, FilterBasicOperationRecordDto, CreateBasicOperationRecordDto, UpdateBasicOperationRecordDto>, IBasicOperationRecordAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicOperationRecordAppService(IBasicOperationRecordRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicOperationRecord> CreateGetListSelector(FilterBasicOperationRecordDto input)
        {
            return _repository.Select
               .WhereIf(input.StationId.HasValue, x => x.StationId == input.StationId)
               .WhereIf(input.StartTime.HasValue, x => input.StartTime >= x.CreationTime)
               .WhereIf(input.EndTime.HasValue, x => input.EndTime <= x.CreationTime)
               .WhereIf(!input.OperationName.IsNullOrWhiteSpace(), x => x.OperationName.Contains(input.OperationName));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicOperationRecord> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicOperationRecord> selector, FilterBasicOperationRecordDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.CreationTime);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "operationname asc": selector.OrderBy(x => x.OperationName); break;
                case "operationname desc": selector.OrderByDescending(x => x.OperationName); break;
                case "stationid asc": selector.OrderBy(x => x.StationId); break;
                case "stationid desc": selector.OrderByDescending(x => x.StationId); break;
                case "creationtime asc": selector.OrderBy(x => x.CreationTime); break;
                case "creationtime desc": selector.OrderByDescending(x => x.CreationTime); break;
                default: selector.OrderByDescending(x => x.CreationTime); break;
            }
        }
    }
}
