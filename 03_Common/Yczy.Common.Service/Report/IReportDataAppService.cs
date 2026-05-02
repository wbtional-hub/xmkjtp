using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报表数据
    /// </summary>
    public interface IReportDataAppService : IBaseAppService<ReportData, ReportDataListDto, ReportDataDto, FilterReportDataDto, CreateReportDataDto, UpdateReportDataDto>
    {
        /// <summary>
        /// 批量创建
        /// </summary>
        /// <param name="list"></param>
        void BatchCreate(List<CreateReportDataDto> list);
    }
}
