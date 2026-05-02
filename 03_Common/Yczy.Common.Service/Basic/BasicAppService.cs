using Abp.Application.Services;
using Abp.Application.Services.Dto;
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
    public class BasicAppService : ApplicationService, IBasicAppService
    {

        private readonly IBasicStationRepository _repository;

        private readonly IBasicStructureTypeRepository _basicStructureTypeRepository;

        private readonly IBasicDeviceTypeRepository _basicDeviceTypeRepository;

        private readonly IBasicParameterTypeRepository _basicParameterTypeRepository;

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="basicParameterTypeRepository"></param>
        public BasicAppService(IBasicStationRepository repository, IBasicStructureTypeRepository basicStructureTypeRepository, IBasicDeviceTypeRepository basicDeviceTypeRepository, IBasicParameterTypeRepository basicParameterTypeRepository, IBasicSensorParameterRepository basicSensorParameterRepository)
        {
            _repository = repository;
            _basicStructureTypeRepository = basicStructureTypeRepository;
            _basicDeviceTypeRepository = basicDeviceTypeRepository;
            _basicParameterTypeRepository = basicParameterTypeRepository;
            _basicSensorParameterRepository = basicSensorParameterRepository;
        }

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<BasicStationListDto> GetBasicStationList(FilterBasicStationDto dto)
        {
            var selector = CreateGetListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
            }
            List<BasicStation> entities = selector.ToTreeList();
            List<BasicStationListDto> dtoList = ObjectMapper.Map<List<BasicStationListDto>>(entities);
            return new ListResultDto<BasicStationListDto>(dtoList);
        }

        private ISelect<BasicStation> CreateGetListSelector(FilterBasicStationDto dto)
        {
            return _repository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .WhereIf(!dto.Code.IsNullOrWhiteSpace(), x => x.Code.Contains(dto.Code))
                .WhereIf(!dto.Pinyin.IsNullOrWhiteSpace(), x => x.Pinyin.Contains(dto.Pinyin))
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId.Equals(dto.ParentId))
                .WhereIf(dto.LevelValue.HasValue, x => x.LevelValue.Equals(dto.LevelValue));
        }

        private void ApplySorting(ISelect<BasicStation> selector, FilterBasicStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        /// <exception cref="NotImplementedException"></exception>
        public ListResultDto<BasicStructureTypeListDto> GetBasicStructureTypeList(FilterBasicStructureTypeDto dto)
        {
            var selector = _basicStructureTypeRepository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId.Equals(dto.ParentId));
            selector.Count(out long count);
            if (count > 0)
            {
                if (dto.Sorting.IsNullOrWhiteSpace())
                {
                    selector.OrderByDescending(x => x.Id);
                }
                else
                {
                    dto.Sorting = dto.Sorting.Trim().ToLower();
                    switch (dto.Sorting)
                    {
                        case "code asc": selector.OrderBy(x => x.Code); break;
                        case "code desc": selector.OrderByDescending(x => x.Code); break;
                        default: selector.OrderBy(x => x.SerialNumber); break;
                    }
                }
            }
            List<BasicStructureType> entities = selector.ToTreeList();
            List<BasicStructureTypeListDto> dtoList = ObjectMapper.Map<List<BasicStructureTypeListDto>>(entities);
            return new ListResultDto<BasicStructureTypeListDto>(dtoList);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        /// <exception cref="NotImplementedException"></exception>
        public ListResultDto<BasicDeviceTypeListDto> GetBasicDeviceTypeList(FilterBasicDeviceTypeDto dto)
        {
            var selector = _basicDeviceTypeRepository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.GroupName.IsNullOrWhiteSpace(), x => x.GroupName.Contains(dto.GroupName));
            selector.Count(out long count);
            if (count > 0)
            {
                if (dto.Sorting.IsNullOrWhiteSpace())
                {
                    selector.OrderByDescending(x => x.Id);
                }
                else
                {
                    dto.Sorting = dto.Sorting.Trim().ToLower();
                    switch (dto.Sorting)
                    {
                        case "code asc": selector.OrderBy(x => x.Code); break;
                        case "code desc": selector.OrderByDescending(x => x.Code); break;
                        default: selector.OrderBy(x => x.SerialNumber).OrderByDescending(x => x.Id); break;
                    }
                }
            }
            List<BasicDeviceType> entities = selector.ToTreeList();
            List<BasicDeviceTypeListDto> dtoList = ObjectMapper.Map<List<BasicDeviceTypeListDto>>(entities);
            return new ListResultDto<BasicDeviceTypeListDto>(dtoList);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        /// <exception cref="NotImplementedException"></exception>
        public ListResultDto<BasicParameterTypeListDto> GetBasicParameterTypeList(FilterBasicParameterTypeDto dto)
        {
            var selector = _basicParameterTypeRepository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.GroupName.IsNullOrWhiteSpace(), x => x.GroupName.Contains(dto.GroupName));
            selector.Count(out long count);
            if (count > 0)
            {
                if (dto.Sorting.IsNullOrWhiteSpace())
                {
                    selector.OrderByDescending(x => x.Id);
                }
                else
                {
                    dto.Sorting = dto.Sorting.Trim().ToLower();
                    switch (dto.Sorting)
                    {
                        case "code asc": selector.OrderBy(x => x.Code); break;
                        case "code desc": selector.OrderByDescending(x => x.Code); break;
                        default: selector.OrderBy(x => x.SerialNumber).OrderByDescending(x => x.Id); break;
                    }
                }
            }
            List<BasicParameterType> entities = selector.ToTreeList();
            List<BasicParameterTypeListDto> dtoList = ObjectMapper.Map<List<BasicParameterTypeListDto>>(entities);
            return new ListResultDto<BasicParameterTypeListDto>(dtoList);
        }

        /// <summary>
        /// 获取传感器参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<BasicSensorParameterListDto> GetBasicSensorParameterList(FilterBasicSensorParameterDto dto)
        {
            var selector = _basicSensorParameterRepository.Select
                .Include(x => x.Station)
                .Include(x => x.Station)
                .Include(x => x.StructureType)
                .Include(x => x.DeviceType)
                .Include(x => x.ParameterType)
                .WhereIf(dto.StationId.HasValue, x => x.StationId.Equals(dto.StationId))
                .WhereIf(dto.StructureTypeId.HasValue, x => x.StructureTypeId.Equals(dto.StructureTypeId))
                .WhereIf(dto.DeviceTypeId.HasValue, x => x.DeviceTypeId.Equals(dto.DeviceTypeId))
                .WhereIf(dto.ParameterTypeId.HasValue, x => x.ParameterTypeId.Equals(dto.ParameterTypeId))
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.ParameterType.Name.Contains(dto.Key));
            selector.Count(out long count);
            if (count > 0)
            {
                if (dto.Sorting.IsNullOrWhiteSpace())
                {
                    selector.OrderBy(x => x.StandardCode);
                }
                else
                {
                    dto.Sorting = dto.Sorting.Trim().ToLower();
                    switch (dto.Sorting)
                    {
                        case "standardcode asc": selector.OrderBy(x => x.StandardCode); break;
                        case "standardcode desc": selector.OrderByDescending(x => x.StandardCode); break;
                        case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                        case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                        default: selector.OrderBy(x => x.SerialNumber).OrderBy(x => x.Id); break;
                    }
                }
            }
            List<BasicSensorParameter> entities = selector.ToList();
            List<BasicSensorParameterListDto> dtoList = ObjectMapper.Map<List<BasicSensorParameterListDto>>(entities);
            return new ListResultDto<BasicSensorParameterListDto>(dtoList);
        }
    }
}
