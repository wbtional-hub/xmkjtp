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
using Yczy.Core;
using Yczy.Mqtt;

namespace Yczy.Common.Service
{
    /// <summary>
    /// Iot服务
    /// </summary>
    public class IotAppService : ApplicationService, IIotAppService
    {
        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        private readonly IBasicParameterOperationRepository _parameterOperationRepository;

        private readonly IAlarmNoticeRepository _alarmNoticeRepository;

        private readonly IMqttManager _mqttManager;

        /// <summary>
        /// 构造函数
        /// </summary>
        public IotAppService(IBasicSensorParameterRepository basicSensorParameterRepository, IBasicParameterOperationRepository parameterOperationRepository, IAlarmNoticeRepository alarmNoticeRepository, IMqttManager mqttManager)
        {
            _basicSensorParameterRepository = basicSensorParameterRepository;
            _parameterOperationRepository = parameterOperationRepository;
            _alarmNoticeRepository = alarmNoticeRepository;
            _mqttManager = mqttManager;
        }

        /// <summary>
        /// 查询历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryDataListDto> QueryHistoricalData(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetAllList(dto);
        }

        /// <summary>
        /// 查询实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<ParameterOfStationDto> QueryRealtimeData(FilterRealtimeDto dto)
        {
            List<ParameterOfStationDto> result = new List<ParameterOfStationDto>();
            if (dto == null || dto.IdList == null || !dto.IdList.Any())
            {
                return result;
            }
            var parameterList = _basicSensorParameterRepository.Select.Where(x => x.IsEnabled == true && dto.IdList.Contains(x.Id)).ToList();
            if (!parameterList.Any())
            {
                return result;
            }
            result = ObjectMapper.Map<List<ParameterOfStationDto>>(parameterList);
            List<HistoryData> historyDataList = RefreshRealtimeData(dto);
            foreach (HistoryData historyData in historyDataList)
            {
                var currentItem = result.Where(x => x.Id.ToString() == historyData.ParameterId).FirstOrDefault();
                if (currentItem != null)
                {
                    currentItem.Value = historyData.Value;
                    currentItem.Text = historyData.Text;
                    currentItem.Time = historyData.Time;
                }
            }
            return result;
        }

        /// <summary>
        /// 刷新实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryData> RefreshRealtimeData(FilterRealtimeDto dto)
        {
            if (dto == null || dto.IdList == null || !dto.IdList.Any())
            {
                return new List<HistoryData>();
            }
            dto.IdList = dto.IdList.Distinct().ToArray();
            string[] keys = new string[dto.IdList.Length];
            for (int i = 0; i < dto.IdList.Length; i++)
            {
                keys[i] = $"ParameterData:{dto.IdList[i]}";
            }
            var result = RedisHelper.MGet<HistoryData>(keys);
            return result.Where(x => x != null).ToList();
        }

        /// <summary>
        /// 远控
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public async Task<Result> RemoteOperation(SimpleOperationInputDto dto)
        {
            Result result = new Result(false, string.Empty);

            #region 验证

            if (!dto.ParameterOperationId.HasValue)
            {
                result.Success = false;
                result.ErrorCode = 1001;
                result.Message = "ParameterOperationId不能为空";
                return result;
            }
            var parameterOperation = _parameterOperationRepository.Where(x => x.Id == dto.ParameterOperationId).ToOne();
            if (parameterOperation == null)
            {
                result.Success = false;
                result.ErrorCode = 2001;
                result.Message = "无对应的远控操作";
                return result;
            }
            if (!dto.WriteValue.HasValue && !parameterOperation.DefaultValue.HasValue)
            {
                //写入值为Null，并且DefaultValue为Null
                result.Success = false;
                result.ErrorCode = 1002;
                result.Message = "写入值不能为空";
                return result;
            }
            else if (!dto.WriteValue.HasValue && parameterOperation.DefaultValue.HasValue)
            {
                //写入值为Null，并且DefaultValue有值
                dto.WriteValue = parameterOperation.DefaultValue.Value;
            }

            if (parameterOperation.MinValue.HasValue && dto.WriteValue < parameterOperation.MinValue)
            {
                result.Success = false;
                result.ErrorCode = 2002;
                result.Message = "写入值小于最小值";
                return result;
            }
            if (parameterOperation.MaxValue.HasValue && dto.WriteValue > parameterOperation.MaxValue)
            {
                result.Success = false;
                result.ErrorCode = 2003;
                result.Message = "写入值大于最大值";
                return result;
            }
            SingleWriteData singleWriteData = new SingleWriteData();
            singleWriteData.id = parameterOperation.WriteTag;

            bool isSuccess = false;
            switch (parameterOperation.DataType)
            {
                case "Float": isSuccess = float.TryParse(dto.WriteValue.Value.ToString(), out float val1); singleWriteData.v = val1; break;
                case "Boolean": isSuccess = (dto.WriteValue.Value == 1d || dto.WriteValue.Value == 0d); singleWriteData.v = (dto.WriteValue.Value == 1d); break;

                case "Byte": isSuccess = byte.TryParse(dto.WriteValue.Value.ToString(), out byte val3); singleWriteData.v = val3; break;
                case "SByte": isSuccess = sbyte.TryParse(dto.WriteValue.Value.ToString(), out sbyte val4); singleWriteData.v = val4; break;

                case "UInt16": isSuccess = ushort.TryParse(dto.WriteValue.Value.ToString(), out ushort val5); singleWriteData.v = val5; break;
                case "Int16": isSuccess = short.TryParse(dto.WriteValue.Value.ToString(), out short val6); singleWriteData.v = val6; break;

                case "UInt32": isSuccess = uint.TryParse(dto.WriteValue.Value.ToString(), out uint val7); singleWriteData.v = val7; break;
                case "Int32": isSuccess = int.TryParse(dto.WriteValue.Value.ToString(), out int val8); singleWriteData.v = val8; break;

                case "UInt64": isSuccess = ulong.TryParse(dto.WriteValue.Value.ToString(), out ulong val9); singleWriteData.v = val9; break;
                case "Int64": isSuccess = long.TryParse(dto.WriteValue.Value.ToString(), out long val10); singleWriteData.v = val10; break;

                case "Double": isSuccess = double.TryParse(dto.WriteValue.Value.ToString(), out double val11); singleWriteData.v = val11; break;
            }
            if (!isSuccess)
            {
                result.Success = false;
                result.ErrorCode = 2004;
                result.Message = "数据类型转换失败";
                return result;
            }
            #endregion

            var data = new List<SingleWriteData>() { singleWriteData };
            try
            {
                await _mqttManager.PublishWriteTagMessage(data);
                result.Success = true;
                result.Message = "操作成功";
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.ErrorCode = 2009;
                result.Message = ex.Message;
                return result;
            }
            return result;
        }

        /// <summary>
        /// 获取报警通知列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<AlarmNoticeListDto> GetAlarmNoticeList(FilterAlarmNoticeDto dto)
        {
            var selector = _alarmNoticeRepository.Select
                .Include(x => x.ConfirmedUser)
                .WhereIf(!dto.AlarmType.IsNullOrWhiteSpace(), x => x.AlarmType == dto.AlarmType)
                .WhereIf(!dto.AlarmLevel.IsNullOrWhiteSpace(), x => x.AlarmLevel == dto.AlarmLevel)
                .WhereIf(dto.IsConfirmed.HasValue, x => x.IsConfirmed == dto.IsConfirmed)
                .WhereIf(dto.StationId.HasValue, x => x.StationId == dto.StationId)
                .WhereIf(dto.StartTime.HasValue, x => x.Time >= dto.StartTime)
                .WhereIf(dto.EndTime.HasValue, x => x.Time < dto.EndTime);

            selector.Count(out long count);
            if (count > 0)
            {
                ApplyAlarmNoticeSorting(selector, dto);
                selector.Skip(dto.SkipCount).Take(dto.MaxResultCount);
            }

            List<AlarmNotice> entities = selector.ToList();
            var items = ObjectMapper.Map<List<AlarmNoticeListDto>>(entities);
            return new PagedResultDto<AlarmNoticeListDto>((int)count, items);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="dto"></param>
        private void ApplyAlarmNoticeSorting(ISelect<AlarmNotice> selector, FilterAlarmNoticeDto dto)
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
                case "createtime desc": selector.OrderByDescending(x => x.CreateTime); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
