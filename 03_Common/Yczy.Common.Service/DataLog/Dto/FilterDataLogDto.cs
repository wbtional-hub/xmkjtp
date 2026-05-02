using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤数据日志Dto
    /// </summary>
    public class FilterDataLogDto : PagedAndSortedResultRequestDto
    {

        /// <summary>
        /// 数据关键字
        /// </summary>
        public string DataTable
        { get; set; }

        /// <summary>
        /// 数据id
        /// </summary>
        public long? DataId
        { get; set; }

        /// <summary>
        /// 最新的
        /// </summary>
        public bool? IsLatest
        { get; set; }

        /// <summary>
        /// 操作用户id
        /// </summary>
        public long? OperatorUserId
        { get; set; }

        /// <summary>
        /// 操作时间
        /// </summary>
        public DateTime? OperationTime
        { get; set; }

        /// <summary>
        /// 操作类型
        /// </summary>
        public string OperationType
        { get; set; }

        /// <summary>
        /// 操作终端
        /// </summary>
        public string OperationTerminal
        { get; set; }

    }
}
