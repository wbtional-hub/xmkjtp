using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤dto
    /// </summary>
    public class FilterAlarmReceiverDto : PagedAndSortedResultRequestDto
    {
        public string RealName
        { get; set; }

        public string Phone
        { get; set; }

        public string Unit
        { get; set; }

        public List<string> UnitList
        { get; set; }

        public string Key
        { get; set; }

        public bool? IsEnabled
        { get; set; }

        public long? ExcludedId
        { get; set; }
    }
}
