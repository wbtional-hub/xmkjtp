using Abp.Dependency;
using Abp.Extensions;
using FreeSql;
using System;
using System.Linq;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Abp.ObjectMapping;
using System.Collections.Generic;
using System.Net.Http;
using Yczy.Core;
using System.Net;
using System.Net.Http.Headers;
using System.Web;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 传感器参数服务
    /// </summary>
    public class BasicSensorParameterAppService : BaseAppService<BasicSensorParameter, BasicSensorParameterListDto, BasicSensorParameterDto, FilterBasicSensorParameterDto, CreateBasicSensorParameterDto, UpdateBasicSensorParameterDto>, IBasicSensorParameterAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicSensorParameterAppService(IBasicSensorParameterRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicSensorParameter> CreateGetListSelector(FilterBasicSensorParameterDto input)
        {
            return _repository.Select
               .Include(x => x.AlarmRule)
               .Include(x => x.Station)
               .Include(x => x.StructureType)
               .Include(x => x.DeviceType)
               .Include(x => x.ParameterType)
               .Include(x => x.ParseValueRule)
               .Include(x => x.ParseTextRule)
               .WhereIf(!input.StructureName.IsNullOrWhiteSpace(), x => x.StructureType.Name.Contains(input.StructureName))
               .WhereIf(input.ExistAlarmRule.HasValue && input.ExistAlarmRule.Value, x => x.AlarmRuleId != null)
               .WhereIf(input.ExistAlarmRule.HasValue && !input.ExistAlarmRule.Value, x => x.AlarmRuleId == null)
               .WhereIf(input.AlarmRuleId.HasValue, x => x.AlarmRuleId.Equals(input.AlarmRuleId.Value))
               .WhereIf(!input.DataType.IsNullOrWhiteSpace(), x => x.DataType.Equals(input.DataType))
               .WhereIf(input.IsSystematic.HasValue, x => x.IsSystematic.Equals(input.IsSystematic))
               .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled))
               .WhereIf(input.IsTop.HasValue, x => x.IsTop.Equals(input.IsTop))
               .WhereIf(input.IsList.HasValue, x => x.IsList.Equals(input.IsList))
               .WhereIf(input.StationId.HasValue, x => x.StationId.Equals(input.StationId))
               .WhereIf(input.StructureTypeId.HasValue, x => x.StructureTypeId.Equals(input.StructureTypeId))
               .WhereIf(input.DeviceTypeId.HasValue, x => x.DeviceTypeId.Equals(input.DeviceTypeId))
               .WhereIf(input.ParameterTypeId.HasValue, x => x.ParameterTypeId.Equals(input.ParameterTypeId))
               .WhereIf(!input.Key.IsNullOrWhiteSpace(), x =>
                    x.ParameterType.Name.Contains(input.Key)
                   || x.ParameterType.Code.Contains(input.Key)
                   || x.NoteName.Contains(input.Key)
                   || x.TagName.Contains(input.Key)
               );
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicSensorParameter> CreateGetByIdSelector()
        {
            return _repository.Select
               .Include(x => x.Station)
               .Include(x => x.StructureType)
               .Include(x => x.MonitoringPoint)
               .Include(x => x.DeviceType)
               .Include(x => x.ParameterType)
               .Include(x => x.ParseValueRule)
               .Include(x => x.ParseTextRule)
               .Include(x => x.AlarmRule);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicSensorParameter> selector, FilterBasicSensorParameterDto input)
        {
            selector.OrderBy(x => x.Station.Code);
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "standardcode asc": selector.OrderBy(x => x.StandardCode); break;
                case "standardcode desc": selector.OrderByDescending(x => x.StandardCode); break;
                case "serialnumber asc": selector.OrderBy(x => x.GroupSerialNumber).OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.GroupSerialNumber).OrderByDescending(x => x.SerialNumber); break;
                case "originalcode asc": selector.OrderBy(x => x.ScadaCode); break;
                case "originalcode desc": selector.OrderByDescending(x => x.ScadaCode); break;
                case "reportedcode asc": selector.OrderBy(x => x.ReportedCode); break;
                case "reportedcode desc": selector.OrderByDescending(x => x.ReportedCode); break;
                default: selector.OrderBy(x => x.StandardCode).OrderBy(x => x.SerialNumber); break;
            }
        }

        /// <summary>
        /// 保存
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool Save(SaveBasicSensorParameterDto dto)
        {
            if (dto.CreatedList.Any())
            {
                var list = this.ObjectMapper.Map<List<BasicSensorParameter>>(dto.CreatedList);
                _repository.Insert(list);
            }

            if (dto.UpdatedList.Any())
            {
                var list = this.ObjectMapper.Map<List<BasicSensorParameter>>(dto.UpdatedList);
                _repository.UpdateDiy.SetSource(list).ExecuteAffrows();
            }

            if (dto.DeletedList.Any())
            {
                var list = this.ObjectMapper.Map<List<BasicSensorParameter>>(dto.DeletedList);
                _repository.Delete(list);
            }

            return true;
        }

        /// <summary>
        /// 导出
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public HttpResponseMessage Export(FilterBasicSensorParameterDto dto)
        {
            var ret = GetList(dto);
            List<BasicSensorParameterExportDto> data = ret.Items.Any() ? ObjectMapper.Map<List<BasicSensorParameterExportDto>>(GetList(dto).Items) : new List<BasicSensorParameterExportDto>();

            Dictionary<string, string> dict = new Dictionary<string, string>();
            dict.Add("StationName", "场站");
            dict.Add("StructureTypeName", "构筑物");
            dict.Add("StructureNo", "构筑物序号");
            dict.Add("DeviceTypeName", "设备");
            dict.Add("DeviceNo", "设备序号");
            dict.Add("ParameterTypeName", "参数");
            dict.Add("NoteName", "注释名");
            dict.Add("StandardCode", "标准位号");
            dict.Add("FormatStandardCode", "格式化标准位号");
            dict.Add("ScadaCode", "Scada位号");
            dict.Add("ReportedCode", "上报位号");
            dict.Add("Unit", "单位");
            dict.Add("ChineseUnit", "中文单位");
            dict.Add("DataPrecision", "数据精度");
            dict.Add("DataTypeName", "数据类型");
            dict.Add("SerialNumber", "序号");

            byte[] filecontent = ExcelExportHelper.ExportExcel(data, dict, string.Empty, false);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new ByteArrayContent(filecontent)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = HttpUtility.UrlEncode(string.Format("场站位号列表{0}.xlsx", DateTime.Now.ToString("MMddHHmmss")));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        const string KEP_PARAMETER = "KepParameter:";

        /// <summary>
        /// 更新报警规则
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool UpdateAlarmRule(UpdateBasicSensorParameterOfAlarmRuleIdDto dto)
        {
            //更新缓存里位号的报警规则id属性
            //1、读取位号的缓存，得到位号对象；
            //2、设置位号对象的AlarmRuleId属性；
            //3、设置位号的缓存；
            string key = $"{KEP_PARAMETER}{dto.Id}";
            MainParameterDto mainParameter = RedisHelper.Get<MainParameterDto>(key);
            if (mainParameter != null)
            {
                mainParameter.AlarmRuleId = dto.AlarmRuleId;
                RedisHelper.Set(key, mainParameter);
            }
            return _repository.UpdateDiy
                .Set(a => a.AlarmRuleId, dto.AlarmRuleId)
                .Where(a => a.Id == dto.Id)
                .ExecuteAffrows() > 0;
        }

        /// <summary>
        /// 更新传感器规则
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool UpdateAlarmRuleTwo(UpdateAlarmRuleAndParameterDto dto)
        {
            #region 1、更新Parameter缓存
            string key = $"Parameter:{dto.Id}";
            SimpleParameterDto simpleParameter = RedisHelper.Get<SimpleParameterDto>(key);
            if (simpleParameter != null)
            {
                simpleParameter.AlarmRuleId = dto.AlarmRuleId;
                RedisHelper.Set(key, simpleParameter);
            }
            else
            {
                return false;
            }
            #endregion

            #region 2、更新RptCode缓存
            string stationKey = $"Station:{simpleParameter.StationId}";
            SimpleStationDto simpleStation = RedisHelper.Get<SimpleStationDto>(stationKey);
            if (simpleStation != null)
            {
                string rptKey = $"RptCode:{simpleStation.ReportedCode}:{simpleParameter.ReportedCode}";
                List<SimpleParameterDto> currentList = RedisHelper.Get<List<SimpleParameterDto>>(rptKey);
                if (currentList != null)
                {
                    currentList.ForEach(x =>
                    {
                        x.AlarmRuleId = dto.AlarmRuleId;
                    });
                    RedisHelper.Set(rptKey, currentList);
                }
            }
            #endregion 

            #region 3、更新数据库
            return _repository.UpdateDiy
                .Set(a => a.AlarmRuleId, dto.AlarmRuleId)
                .Where(a => a.Id == dto.Id)
                .ExecuteAffrows() > 0;
            #endregion 
        }

        /// <summary>
        /// 更新传感器限值
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool UpdateReferenceLimit(UpdateReferenceLimitDto dto)
        {
            #region 1、更新Parameter缓存
            string key = $"Parameter:{dto.Id}";
            SimpleParameterDto simpleParameter = RedisHelper.Get<SimpleParameterDto>(key);
            if (simpleParameter != null)
            {
                simpleParameter.ReferenceUpperLimit = dto.ReferenceUpperLimit;
                simpleParameter.ReferenceLowerLimit = dto.ReferenceLowerLimit;
                RedisHelper.Set(key, simpleParameter);
            }
            else 
            {
                return false;
            }
            #endregion

            #region 2、更新RptCode缓存
            string stationKey = $"Station:{simpleParameter.StationId}";
            SimpleStationDto simpleStation = RedisHelper.Get<SimpleStationDto>(stationKey);
            if (simpleStation != null)
            {
                string rptKey = $"RptCode:{simpleStation.ReportedCode}:{simpleParameter.ReportedCode}";
                List<SimpleParameterDto> currentList = RedisHelper.Get<List<SimpleParameterDto>>(rptKey);
                if (currentList != null)
                {
                    currentList.ForEach(x =>
                    {
                        x.ReferenceUpperLimit = dto.ReferenceUpperLimit;
                        x.ReferenceLowerLimit = dto.ReferenceLowerLimit;
                    });
                    RedisHelper.Set(rptKey, currentList);
                }
            }
            #endregion 

            #region 3、更新数据库
            return _repository.UpdateDiy
                .Set(a => a.ReferenceUpperLimit, dto.ReferenceUpperLimit)
                .Set(a => a.ReferenceLowerLimit, dto.ReferenceLowerLimit)
                .Where(a => a.Id == dto.Id)
                .ExecuteAffrows() > 0;
            #endregion 
        }

        /// <summary>
        /// 删除报警规则
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool RemoveAlarmRule(UpdateBasicSensorParameterOfAlarmRuleIdDto dto)
        {
            if (!dto.AlarmRuleId.HasValue)
            {
                return false;
            }

            #region 1、更新Parameter缓存
            string key = $"Parameter:{dto.Id}";
            SimpleParameterDto simpleParameter = RedisHelper.Get<SimpleParameterDto>(key);
            if (simpleParameter != null)
            {
                simpleParameter.AlarmRuleId = null;
                RedisHelper.Set(key, simpleParameter);
            }
            else 
            {
                return false;
            }
            #endregion

            #region 2、更新RptCode缓存
            string stationKey = $"Station:{simpleParameter.StationId}";
            SimpleStationDto simpleStation = RedisHelper.Get<SimpleStationDto>(stationKey);
            if (simpleStation != null)
            {
                string rptKey = $"RptCode:{simpleStation.ReportedCode}:{simpleParameter.ReportedCode}";
                List<SimpleParameterDto> currentList = RedisHelper.Get<List<SimpleParameterDto>>(rptKey);
                if (currentList != null)
                {
                    currentList.ForEach(x => x.AlarmRuleId = null);
                    RedisHelper.Set(rptKey, currentList);
                }
            }
            #endregion 

            #region 3、更新数据库
            _repository.UpdateDiy
                .Set(a => a.AlarmRuleId, null)
                .Where(a => a.Id == dto.Id)
                .ExecuteAffrows();
            #endregion

            #region 4、删除报警规则
            IAlarmRuleAppService alarmRuleAppService = IocManager.Instance.Resolve<IAlarmRuleAppService>();
            alarmRuleAppService.DeleteById(dto.AlarmRuleId.Value);
            #endregion

            return true;
        }
    }
}
