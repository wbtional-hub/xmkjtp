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
    /// 采集设备服务
    /// </summary>
    public class BasicAcquisitionDeviceAppService : BaseAppService<BasicAcquisitionDevice, BasicAcquisitionDeviceListDto, BasicAcquisitionDeviceDto, FilterBasicAcquisitionDeviceDto, CreateBasicAcquisitionDeviceDto, UpdateBasicAcquisitionDeviceDto>, IBasicAcquisitionDeviceAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicAcquisitionDeviceAppService(IBasicAcquisitionDeviceRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicAcquisitionDevice> CreateGetListSelector(FilterBasicAcquisitionDeviceDto input)
        {
            return _repository.Select
               .Include(x => x.Station)
               .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled))
               .WhereIf(!input.DeviceType.IsNullOrWhiteSpace(), x => x.DeviceType.Equals(input.DeviceType))
               .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Key) || x.Station.Name.Contains(input.Key));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicAcquisitionDevice> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Station)
               .Include(x => x.Station);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicAcquisitionDevice> selector, FilterBasicAcquisitionDeviceDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.Station.Code).OrderByDescending(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "name asc": selector.OrderBy(x => x.Name); break;
                case "name desc": selector.OrderByDescending(x => x.Name); break;
                case "devicetype asc": selector.OrderBy(x => x.DeviceType); break;
                case "devicetype desc": selector.OrderByDescending(x => x.DeviceType); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderBy(x => x.Station.Code).OrderByDescending(x => x.SerialNumber); break;
            }
        }
    }
}
