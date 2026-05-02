using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Extensions;
using FreeSql;
using MiniExcelLibs;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 公开查询数据服务
    /// </summary>
    public class PublicQueryDataAppService : ApplicationService, IPublicQueryDataAppService
    {
        private readonly IBasicStationRepository _stationRepository;

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        private readonly IBasicStructureRepository _basicStructureRepository;

        private readonly IBasicItSupplierRepository _basicItSupplierRepository;

        private string _templatePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "HistoryData.xlsx");

        private string _exportTemplatePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "ExportHistoryData.xlsx");

        private string _waterPressurePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "WaterPressure.xlsx");

        private string _pumpStationDailyReportPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "PumpStationDailyReport.xlsx");

        private const int DEFAULT_LEVEL_VALUE = 4;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="stationRepository">场站</param>
        /// <param name="basicSensorParameterRepository">参数</param>
        public PublicQueryDataAppService(IBasicStationRepository stationRepository, IBasicSensorParameterRepository basicSensorParameterRepository, IBasicStructureRepository basicStructureRepository, IBasicItSupplierRepository basicItSupplierRepository)
        {
            _stationRepository = stationRepository;
            _basicSensorParameterRepository = basicSensorParameterRepository;
            _basicStructureRepository = basicStructureRepository;
            _basicItSupplierRepository = basicItSupplierRepository;
        }

        /// <summary>
        /// 获取带构筑物的站点
        /// </summary>
        /// <remarks></remarks>
        /// <returns></returns>
        public ListResultDto<BasicStationListDto> GetStationListWithStructures()
        {
            var entityList = _stationRepository.Select
                .Where(x => x.IsEnabled.Equals(true))
                .Where(x => _basicStructureRepository.Select.Where(y => x.Id == y.StationId).Any() && x.LevelValue == DEFAULT_LEVEL_VALUE)
                .OrderBy(x => x.SerialNumber)
                .ToTreeList();
            var dtoList = ObjectMapper.Map<List<BasicStationListDto>>(entityList);
            return new ListResultDto<BasicStationListDto>(dtoList);
        }

        /// <summary>
        /// 获取构筑物列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<BasicStructureListDto> GetStructureList(FilterBasicStructureDto dto)
        {
            var entityList = _basicStructureRepository.Select.Include(x => x.ItSupplier)
                .WhereIf(dto.StationId.HasValue, x => x.StationId == dto.StationId)
                .WhereIf(dto.ItSupplierId.HasValue, x => x.ItSupplierId.Equals(dto.ItSupplierId))
                .WhereIf(dto.StructureTypeId.HasValue, x => x.StructureTypeId.Equals(dto.StructureTypeId))
                .WhereIf(!dto.StructureNo.IsNullOrWhiteSpace(), x => x.StructureNo.Contains(dto.StructureNo))
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .OrderBy(x => x.SerialNumber)
                .ToTreeList();
            var dtoList = ObjectMapper.Map<List<BasicStructureListDto>>(entityList);
            return new ListResultDto<BasicStructureListDto>(dtoList);
        }

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<BasicStationListDto> GetStationList(FilterBasicStationDto dto)
        {
            var selector = CreateBasicStationSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplyBasicStationSorting(selector, dto);
            }
            List<BasicStation> entities = selector.ToTreeList();
            List<BasicStationListDto> dtoList = ObjectMapper.Map<List<BasicStationListDto>>(entities);
            return new ListResultDto<BasicStationListDto>(dtoList);
        }

        /// <summary>
        /// 获取参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<ParameterListDto> GetParameterList(FilterParameterDto dto)
        {
            var selector = _basicSensorParameterRepository.Select
                .Include(p => p.StructureType)
                .Include(p => p.DeviceType)
                .Include(p => p.ParameterType)
                .Where(p => p.IsEnabled == true && p.IsTop == true)
                .Where(p => p.StationId == dto.StationId)
                .WhereIf(dto.IsList.HasValue, p => p.IsList == dto.IsList.Value)
                .WhereIf(dto.IsHot.HasValue, p => p.IsHot == dto.IsHot.Value)
                .WhereIf(dto.StructureTypeIdList != null && dto.StructureTypeIdList.Any(), p => dto.StructureTypeIdList.Contains(p.StructureTypeId))
                .WhereIf(dto.StructureNoList != null && dto.StructureNoList.Any(), p => dto.StructureNoList.Contains(p.StructureNo))
                .WhereIf(dto.DeviceTypeIdList != null && dto.DeviceTypeIdList.Any(), p => dto.DeviceTypeIdList.Contains(p.DeviceTypeId));

            selector.Count(out long count);
            if (count > 0)
            {
                ApplyParameterSorting(selector, dto);
            }
            List<BasicSensorParameter> entities = selector.ToList();
            List<ParameterListDto> dtoList = ObjectMapper.Map<List<ParameterListDto>>(entities);

            if (dtoList.Any())
            {
                var idList = dtoList.Select(x => x.Id.ToString()).ToList();
                List<HistoryData> data = RefreshParameterList(idList);
                foreach (ParameterListDto item in dtoList)
                {
                    HistoryData historyData = data.Where(x => x.ParameterId == item.Id.ToString()).FirstOrDefault();
                    if (historyData != null)
                    {
                        item.Time = historyData.Time;
                        item.Value = historyData.Value;
                        item.Text = historyData.Text;
                    }
                }
            }
            return new ListResultDto<ParameterListDto>(dtoList);
        }

        /// <summary>
        /// 获取分组的参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<ParameterGroupDto> GetParameterListByGroup(FilterParameterDto dto)
        {
            var selector = _basicSensorParameterRepository.Select
                .Include(p => p.StructureType)
                .Include(p => p.DeviceType)
                .Include(p => p.ParameterType)
                .Where(p => p.IsEnabled == true && p.IsTop == true)
                .Where(p => p.StationId == dto.StationId)
                .WhereIf(dto.IsList.HasValue, p => p.IsList == dto.IsList.Value)
                .WhereIf(dto.IsHot.HasValue, p => p.IsHot == dto.IsHot.Value)
                .WhereIf(dto.StructureTypeIdList != null && dto.StructureTypeIdList.Any(), p => dto.StructureTypeIdList.Contains(p.StructureTypeId))
                .WhereIf(dto.StructureNoList != null && dto.StructureNoList.Any(), p => dto.StructureNoList.Contains(p.StructureNo))
                .WhereIf(dto.DeviceTypeIdList != null && dto.DeviceTypeIdList.Any(), p => dto.DeviceTypeIdList.Contains(p.DeviceTypeId));

            selector.Count(out long count);
            if (count > 0)
            {
                ApplyParameterSorting(selector, dto);
            }
            List<BasicSensorParameter> entities = selector.ToList();
            List<ParameterListDto> dtoList = ObjectMapper.Map<List<ParameterListDto>>(entities);
            List<ParameterGroupDto> groupList = new List<ParameterGroupDto>();
            if (dtoList.Any())
            {
                var idList = dtoList.Select(x => x.Id.ToString()).ToList();
                List<HistoryData> data = RefreshParameterList(idList);
                foreach (ParameterListDto item in dtoList)
                {
                    HistoryData historyData = data.Where(x => x.ParameterId == item.Id.ToString()).FirstOrDefault();
                    if (historyData != null)
                    {
                        item.Time = historyData.Time;
                        item.Value = historyData.Value;
                        item.Text = historyData.Text;
                    }
                }

                //进行分组
                groupList = dtoList.OrderBy(x => x.GroupSerialNumber)
                    .ThenBy(x => x.SerialNumber)
                    .GroupBy(x => new { x.GroupName, x.GroupSerialNumber })
                    .Select(p => new ParameterGroupDto() { GroupName = p.Key.GroupName, GroupSerialNumber = p.Key.GroupSerialNumber, Data = ConvertToDto(p) })
                    .ToList();

            }
            return new ListResultDto<ParameterGroupDto>(groupList);
        }

        private List<ParameterGroupItemDto> ConvertToDto(IEnumerable<ParameterListDto> data)
        {
            List<ParameterGroupItemDto> result = new List<ParameterGroupItemDto>();
            foreach (ParameterListDto dto in data)
            {
                ParameterGroupItemDto parameterGroupItemDto = new ParameterGroupItemDto();
                parameterGroupItemDto.SerialNumber = dto.SerialNumber;
                parameterGroupItemDto.TagName = dto.TagName;
                parameterGroupItemDto.Text = dto.Text;
                parameterGroupItemDto.Value = dto.Value;
                parameterGroupItemDto.Unit = dto.Unit;
                parameterGroupItemDto.Time = dto.Time;
                parameterGroupItemDto.Id = dto.Id;
                result.Add(parameterGroupItemDto);
            }
            return result;
        }

        /// <summary>
        /// 获取最新数据
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        public List<HistoryData> RefreshParameterList(List<string> parameterIdList)
        {
            return InfluxDBManager.Instance.GetLatestListByParameter(parameterIdList);
        }

        /// <summary>
        /// 获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetAllList(dto);
        }

        /// <summary>
        /// 获取指定级别历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryDataListDto> GetAllListByLevel(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetAllListByLevel(dto);
        }

        /// <summary>
        /// 分页获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetList(dto);
        }

        /// <summary>
        /// 导出数据
        /// </summary>
        /// <returns></returns>
        public HttpResponseMessage Export(FilterHistoryDataDto dto)
        {
            BasicSensorParameter basicSensorParameter = _basicSensorParameterRepository.Select
               .Where(p => p.IsEnabled == true && p.Id == Convert.ToInt64(dto.ParameterId))
               .ToOne();

            if (basicSensorParameter == null)
            {
                return null;
            }


            List<ExportHistoryDataListDto> data = InfluxDBManager.Instance.ExportAllList(dto);

            //生成数据
            var AllDatas = new
            {
                Title = basicSensorParameter.NoteName,
                Unit = string.IsNullOrWhiteSpace(basicSensorParameter.Unit) ? string.Empty : string.Format("({0})", basicSensorParameter.Unit),
                Datas = data
            };
            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");

            if (dto.TimeLevel.HasValue && dto.TimeLevel != TimeLevel.Default)
            {
                MiniExcel.SaveAsByTemplate(targetPath, _exportTemplatePath, AllDatas);
            }
            else 
            {
                MiniExcel.SaveAsByTemplate(targetPath, _templatePath, AllDatas);
            }

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("导出数据", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        /// <summary>
        /// 导出泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <returns></returns>
        public HttpResponseMessage ExportPumpStationDailyReport(DateTime startExportDate)
        {
            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, _parameterIdList);
            //生成数据
            var allDatas = new
            {
                Title = "日报表",
                Datas = ConvertToDto(data)
            };

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _pumpStationDailyReportPath, allDatas);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("导出数据", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        /// <summary>
        /// 导出泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        public HttpResponseMessage ExportPumpStationDailyReport(DateTime startExportDate, long stationId)
        {
            string filePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "ReportConfig", string.Format("{0}.json", stationId));
            if (!File.Exists(filePath))
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }
            string content = File.ReadAllText(filePath, Encoding.UTF8);
            if (content.IsNullOrWhiteSpace())
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }
            ReportConfigDto reportConfig = JsonConvert.DeserializeObject<ReportConfigDto>(content);
            if (reportConfig == null || !reportConfig.ParameterIdList.Any())
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }

            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, reportConfig.ParameterIdList);
            //生成数据
            var allDatas = new
            {
                Title = "日报表",
                Datas = ConvertToDto2(data, reportConfig.ParameterIdList)
            };

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _pumpStationDailyReportPath, allDatas);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("导出数据", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        /// <summary>
        /// 导出泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="endExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        public HttpResponseMessage ExportPumpStationDailyReport(DateTime startExportDate, DateTime endExportDate, long stationId)
        {
            string filePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "ReportConfig", string.Format("{0}.json", stationId));
            if (!File.Exists(filePath))
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }
            string content = File.ReadAllText(filePath, Encoding.UTF8);
            if (content.IsNullOrWhiteSpace())
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }
            ReportConfigDto reportConfig = JsonConvert.DeserializeObject<ReportConfigDto>(content);
            if (reportConfig == null || !reportConfig.ParameterIdList.Any())
            {
                return new HttpResponseMessage(HttpStatusCode.BadRequest);
            }

            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, endExportDate.Date, reportConfig.ParameterIdList);
            //生成数据
            var allDatas = new
            {
                Title = "日报表",
                Datas = ConvertToDto2(data, reportConfig.ParameterIdList)
            };

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _pumpStationDailyReportPath, allDatas);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("导出数据", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <returns></returns>
        public List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate)
        {
            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, _parameterIdList);
            return ConvertToDto(data);
        }

        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate">开始导出日期</param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        public List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate, long stationId)
        {
            List<PumpStationDailyReportDto> ret = new List<PumpStationDailyReportDto>();

            string filePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "ReportConfig", string.Format("{0}.json", stationId));
            if (!File.Exists(filePath))
            {
                return ret;
            }
            string content = File.ReadAllText(filePath, Encoding.UTF8);
            if (content.IsNullOrWhiteSpace())
            {
                return ret;
            }
            ReportConfigDto reportConfig = JsonConvert.DeserializeObject<ReportConfigDto>(content);
            if (reportConfig == null || !reportConfig.ParameterIdList.Any())
            {
                return ret;
            }
            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, reportConfig.ParameterIdList);
            if (!data.Any())
            {
                return ret;
            }
            return ConvertToDto2(data, reportConfig.ParameterIdList);
        }

        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate">开始导出日期</param>
        /// <param name="endExportDate">结束导出日期</param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        public List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate, DateTime endExportDate, long stationId)
        {
            List<PumpStationDailyReportDto> ret = new List<PumpStationDailyReportDto>();

            string filePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "ReportConfig", string.Format("{0}.json", stationId));
            if (!File.Exists(filePath))
            {
                return ret;
            }
            string content = File.ReadAllText(filePath, Encoding.UTF8);
            if (content.IsNullOrWhiteSpace())
            {
                return ret;
            }
            ReportConfigDto reportConfig = JsonConvert.DeserializeObject<ReportConfigDto>(content);
            if (reportConfig == null || !reportConfig.ParameterIdList.Any())
            {
                return ret;
            }
            List<HistoryData> data = InfluxDBManager.Instance.GetPumpStationDailyReport(startExportDate.Date, endExportDate.Date, reportConfig.ParameterIdList);
            if (!data.Any())
            {
                return ret;
            }
            return ConvertToDto2(data, reportConfig.ParameterIdList);
        }

        private List<PumpStationDailyReportDto> ConvertToDto(List<HistoryData> data)
        {
            List<PumpStationDailyReportDto> result = new List<PumpStationDailyReportDto>();
            var groups = data.GroupBy(x => x.Time).OrderBy(x => x.Key);
            int i = 0;
            foreach (var groupItem in groups)
            {
                PumpStationDailyReportDto dto = new PumpStationDailyReportDto();
                dto.Time = groupItem.Key.ToString("H:mm");
                if (i == 24)
                {
                    dto.Time = "24:00";
                }
                i++;

                foreach (var parameterId in _parameterIdList)
                {
                    var d = groupItem.Where(x => x.ParameterId == parameterId.ToString()).FirstOrDefault();
                    if (d == null)
                    {
                        continue;
                    }
                    int index = _parameterIdList.IndexOf(parameterId);
                    switch (index)
                    {
                        case 0: dto.Ljll = d.Value; break;
                        case 1: dto.Ssll = d.Value; break;
                        case 2: dto.Gsqsw = d.Value; break;
                        case 3: dto.Bksw = d.Value; break;
                        case 4: dto.Ydl = d.Value; break;
                        case 5: dto.Zysljll = d.Value; break;
                        case 6: dto.Xsyl = d.Value; break;
                        case 7: dto.Ljyl = d.Value; break;
                        case 8: dto.Gsyxzt1 = d.Text; break;
                        case 9: dto.Gsyxsj1 = d.Value; break;
                        case 10: dto.Gsyxzt2 = d.Text; break;
                        case 11: dto.Gsyxsj2 = d.Value; break;
                        case 12: dto.Ccyxzt = d.Text; break;
                        case 13: dto.Sbyxzt1 = d.Text; break;
                        case 14: dto.Sbyxsj1 = d.Value; break;
                        case 15: dto.Sbyxdl1 = d.Value; break;
                        case 16: dto.Sbyxzt2 = d.Text; break;
                        case 17: dto.Sbyxsj2 = d.Value; break;
                        case 18: dto.Sbyxdl2 = d.Value; break;
                        case 19: dto.Sbyxzt3 = d.Text; break;
                        case 20: dto.Sbyxsj3 = d.Value; break;
                        case 21: dto.Sbyxdl3 = d.Value; break;
                        case 22: dto.Ccyxsj = d.Value; break;
                    }
                }
                result.Add(dto);
            }

            #region 统计

            PumpStationDailyReportDto maxValRow = new PumpStationDailyReportDto();
            maxValRow.Time = "最大值";
            maxValRow.Ssll = result.Max(x => x.Ssll);
            maxValRow.Gsqsw = result.Max(x => x.Gsqsw);
            maxValRow.Bksw = result.Max(x => x.Bksw);
            maxValRow.Xsyl = result.Max(x => x.Xsyl);
            maxValRow.Sbyxdl1 = result.Max(x => x.Sbyxdl1);
            maxValRow.Sbyxdl2 = result.Max(x => x.Sbyxdl2);
            maxValRow.Sbyxdl3 = result.Max(x => x.Sbyxdl3);
            result.Add(maxValRow);

            PumpStationDailyReportDto minValRow = new PumpStationDailyReportDto();
            minValRow.Time = "最小值";
            minValRow.Ssll = result.Min(x => x.Ssll);
            minValRow.Gsqsw = result.Min(x => x.Gsqsw);
            minValRow.Bksw = result.Min(x => x.Bksw);
            minValRow.Xsyl = result.Min(x => x.Xsyl);
            minValRow.Sbyxdl1 = result.Min(x => x.Sbyxdl1);
            minValRow.Sbyxdl2 = result.Min(x => x.Sbyxdl2);
            minValRow.Sbyxdl3 = result.Min(x => x.Sbyxdl3);
            result.Add(minValRow);

            PumpStationDailyReportDto pjValRow = new PumpStationDailyReportDto();
            pjValRow.Time = "平均值";
            pjValRow.Ssll = RoundVal(result.Average(x => x.Ssll));
            pjValRow.Gsqsw = RoundVal(result.Average(x => x.Gsqsw));
            pjValRow.Bksw = RoundVal(result.Average(x => x.Bksw));
            pjValRow.Xsyl = RoundVal(result.Average(x => x.Xsyl));
            pjValRow.Sbyxdl1 = RoundVal(result.Average(x => x.Sbyxdl1));
            pjValRow.Sbyxdl2 = RoundVal(result.Average(x => x.Sbyxdl2));
            pjValRow.Sbyxdl3 = RoundVal(result.Average(x => x.Sbyxdl3));
            result.Add(pjValRow);

            PumpStationDailyReportDto ljValRow = new PumpStationDailyReportDto();
            ljValRow.Time = "累计值";
            if (result.Max(x => x.Ljll).HasValue)
            {
                ljValRow.Ljll = RoundVal(result.Max(x => x.Ljll) - result.Min(x => x.Ljll));
            }
            if (result.Max(x => x.Ydl).HasValue)
            {
                ljValRow.Ydl = RoundVal(result.Max(x => x.Ydl) - result.Min(x => x.Ydl));
            }
            if (result.Max(x => x.Zysljll).HasValue)
            {
                ljValRow.Zysljll = RoundVal(result.Max(x => x.Zysljll) - result.Min(x => x.Zysljll));
            }
            if (result.Max(x => x.Ljyl).HasValue)
            {
                ljValRow.Ljyl = RoundVal(result.Max(x => x.Ljyl) - result.Min(x => x.Ljyl));
            }
            if (result.Max(x => x.Gsyxsj1).HasValue)
            {
                ljValRow.Gsyxsj1 = RoundVal(result.Max(x => x.Gsyxsj1) - result.Min(x => x.Gsyxsj1));
            }
            if (result.Max(x => x.Gsyxsj2).HasValue)
            {
                ljValRow.Gsyxsj2 = RoundVal(result.Max(x => x.Gsyxsj2) - result.Min(x => x.Gsyxsj2));
            }
            if (result.Max(x => x.Sbyxsj1).HasValue)
            {
                ljValRow.Sbyxsj1 = RoundVal(result.Max(x => x.Sbyxsj1) - result.Min(x => x.Sbyxsj1));
            }
            if (result.Max(x => x.Sbyxsj2).HasValue)
            {
                ljValRow.Sbyxsj2 = RoundVal(result.Max(x => x.Sbyxsj2) - result.Min(x => x.Sbyxsj2));
            }
            if (result.Max(x => x.Sbyxsj3).HasValue)
            {
                ljValRow.Sbyxsj3 = RoundVal(result.Max(x => x.Sbyxsj3) - result.Min(x => x.Sbyxsj3));
            }
            result.Add(ljValRow);

            #endregion

            return result;
        }

        private List<PumpStationDailyReportDto> ConvertToDto2(List<HistoryData> data, List<long> parameterIdList)
        {
            List<PumpStationDailyReportDto> result = new List<PumpStationDailyReportDto>();
            var groups = data.GroupBy(x => x.Time).OrderBy(x => x.Key);
            int i = 0;
            foreach (var groupItem in groups)
            {
                PumpStationDailyReportDto dto = new PumpStationDailyReportDto();
                dto.Time = groupItem.Key.ToString("yyyy-MM-dd HH:mm");
                //if (i == 24)
                //{
                //    dto.Time = "24:00";
                //}
                i++;

                foreach (var parameterId in parameterIdList)
                {
                    var d = groupItem.Where(x => x.ParameterId == parameterId.ToString()).FirstOrDefault();
                    if (d == null)
                    {
                        continue;
                    }

                    int index = parameterIdList.IndexOf(parameterId);
                    double? val = (parameterId == 0 ? null : d.Value);
                    string text = (parameterId == 0 ? null : d.Text);
                    switch (index)
                    {
                        case 0: dto.Ljll = val; break;
                        case 1: dto.Ssll = val; break;
                        case 2: dto.Gsqsw = val; break;
                        case 3: dto.Bksw = val; break;
                        case 4: dto.Ydl = val; break;
                        case 5: dto.Zysljll = val; break;
                        case 6: dto.Xsyl = val; break;
                        case 7: dto.Ljyl = val; break;
                        case 8: dto.Gsyxzt1 = text; break;
                        case 9: dto.Gsyxsj1 = val; break;
                        case 10: dto.Gsyxzt2 = text; break;
                        case 11: dto.Gsyxsj2 = val; break;
                        case 12: dto.Ccyxzt = text; break;
                        case 13: dto.Ccyxsj = val; break;
                        case 14: dto.Sbyxzt1 = text; break;
                        case 15: dto.Sbyxsj1 = val; break;
                        case 16: dto.Sbyxdl1 = val; break;
                        case 17: dto.Sbyxzt2 = text; break;
                        case 18: dto.Sbyxsj2 = val; break;
                        case 19: dto.Sbyxdl2 = val; break;
                        case 20: dto.Sbyxzt3 = text; break;
                        case 21: dto.Sbyxsj3 = val; break;
                        case 22: dto.Sbyxdl3 = val; break;
                        case 23: dto.Sbyxzt4 = text; break;
                        case 24: dto.Sbyxsj4 = val; break;
                        case 25: dto.Sbyxdl4 = val; break;
                        case 26: dto.Sbyxzt5 = text; break;
                        case 27: dto.Sbyxsj5 = val; break;
                        case 28: dto.Sbyxdl5 = val; break;
                    }
                }
                result.Add(dto);
            }

            #region 统计

            PumpStationDailyReportDto maxValRow = new PumpStationDailyReportDto();
            maxValRow.Time = "最大值";
            maxValRow.Ssll = result.Max(x => x.Ssll);
            maxValRow.Gsqsw = result.Max(x => x.Gsqsw);
            maxValRow.Bksw = result.Max(x => x.Bksw);
            maxValRow.Xsyl = result.Max(x => x.Xsyl);
            maxValRow.Sbyxdl1 = result.Max(x => x.Sbyxdl1);
            maxValRow.Sbyxdl2 = result.Max(x => x.Sbyxdl2);
            maxValRow.Sbyxdl3 = result.Max(x => x.Sbyxdl3);
            maxValRow.Sbyxdl4 = result.Max(x => x.Sbyxdl4);
            maxValRow.Sbyxdl5 = result.Max(x => x.Sbyxdl5);
            result.Add(maxValRow);

            PumpStationDailyReportDto minValRow = new PumpStationDailyReportDto();
            minValRow.Time = "最小值";
            minValRow.Ssll = result.Where(x => x.Ssll > 0).Min(x => x.Ssll);
            minValRow.Gsqsw = result.Min(x => x.Gsqsw);
            minValRow.Bksw = result.Min(x => x.Bksw);
            minValRow.Xsyl = result.Min(x => x.Xsyl);
            minValRow.Sbyxdl1 = result.Where(x => x.Sbyxdl1 > 0).Min(x => x.Sbyxdl1);
            minValRow.Sbyxdl2 = result.Where(x => x.Sbyxdl2 > 0).Min(x => x.Sbyxdl2);
            minValRow.Sbyxdl3 = result.Where(x => x.Sbyxdl3 > 0).Min(x => x.Sbyxdl3);
            minValRow.Sbyxdl4 = result.Where(x => x.Sbyxdl4 > 0).Min(x => x.Sbyxdl4);
            minValRow.Sbyxdl5 = result.Where(x => x.Sbyxdl5 > 0).Min(x => x.Sbyxdl5);
            result.Add(minValRow);

            PumpStationDailyReportDto pjValRow = new PumpStationDailyReportDto();
            pjValRow.Time = "平均值";
            pjValRow.Ssll = RoundVal(result.Where(x => x.Ssll > 0).Average(x => x.Ssll));
            pjValRow.Gsqsw = RoundVal(result.Average(x => x.Gsqsw));
            pjValRow.Bksw = RoundVal(result.Average(x => x.Bksw));
            pjValRow.Xsyl = RoundVal(result.Average(x => x.Xsyl));
            pjValRow.Sbyxdl1 = RoundVal(result.Where(x => x.Sbyxdl1 > 0).Average(x => x.Sbyxdl1));
            pjValRow.Sbyxdl2 = RoundVal(result.Where(x => x.Sbyxdl2 > 0).Average(x => x.Sbyxdl2));
            pjValRow.Sbyxdl3 = RoundVal(result.Where(x => x.Sbyxdl3 > 0).Average(x => x.Sbyxdl3));
            pjValRow.Sbyxdl4 = RoundVal(result.Where(x => x.Sbyxdl4 > 0).Average(x => x.Sbyxdl4));
            pjValRow.Sbyxdl5 = RoundVal(result.Where(x => x.Sbyxdl5 > 0).Average(x => x.Sbyxdl5));
            result.Add(pjValRow);

            PumpStationDailyReportDto ljValRow = new PumpStationDailyReportDto();
            ljValRow.Time = "累计值";
            if (result.Max(x => x.Ljll).HasValue)
            {
                ljValRow.Ljll = RoundVal(result.Max(x => x.Ljll) - result.Min(x => x.Ljll));
            }
            if (result.Max(x => x.Ydl).HasValue)
            {
                ljValRow.Ydl = RoundVal(result.Max(x => x.Ydl) - result.Min(x => x.Ydl));
            }
            if (result.Max(x => x.Zysljll).HasValue)
            {
                ljValRow.Zysljll = RoundVal(result.Max(x => x.Zysljll) - result.Min(x => x.Zysljll));
            }
            if (result.Max(x => x.Ljyl).HasValue)
            {
                ljValRow.Ljyl = RoundVal(result.Max(x => x.Ljyl) - result.Min(x => x.Ljyl));
            }
            if (result.Max(x => x.Gsyxsj1).HasValue)
            {
                ljValRow.Gsyxsj1 = RoundVal(result.Max(x => x.Gsyxsj1) - result.Min(x => x.Gsyxsj1));
            }
            if (result.Max(x => x.Gsyxsj2).HasValue)
            {
                ljValRow.Gsyxsj2 = RoundVal(result.Max(x => x.Gsyxsj2) - result.Min(x => x.Gsyxsj2));
            }
            if (result.Max(x => x.Sbyxsj1).HasValue)
            {
                ljValRow.Sbyxsj1 = RoundVal(result.Max(x => x.Sbyxsj1) - result.Min(x => x.Sbyxsj1));
            }
            if (result.Max(x => x.Sbyxsj2).HasValue)
            {
                ljValRow.Sbyxsj2 = RoundVal(result.Max(x => x.Sbyxsj2) - result.Min(x => x.Sbyxsj2));
            }
            if (result.Max(x => x.Sbyxsj3).HasValue)
            {
                ljValRow.Sbyxsj3 = RoundVal(result.Max(x => x.Sbyxsj3) - result.Min(x => x.Sbyxsj3));
            }
            if (result.Max(x => x.Sbyxsj4).HasValue)
            {
                ljValRow.Sbyxsj4 = RoundVal(result.Max(x => x.Sbyxsj4) - result.Min(x => x.Sbyxsj4));
            }
            if (result.Max(x => x.Sbyxsj5).HasValue)
            {
                ljValRow.Sbyxsj5 = RoundVal(result.Max(x => x.Sbyxsj5) - result.Min(x => x.Sbyxsj5));
            }
            result.Add(ljValRow);

            #endregion

            return result;
        }


        private double? RoundVal(double? val)
        {
            if (val.HasValue)
            {
                return Math.Round(val.Value, 2);
            }
            return val;
        }

        /// <summary>
        /// 导出水压Report
        /// </summary>
        /// <returns></returns>
        public HttpResponseMessage ExportWaterPressure(DateTime startExportDate, long parameterId)
        {
            List<HistoryData> data = InfluxDBManager.Instance.GetWaterPressureList(startExportDate.Date, parameterId);

            var nextDayDate = startExportDate.Date.AddDays(1);

            var firstDay = data.Where(x => x.Time < nextDayDate).ToList();
            var secondDay = data.Where(x => x.Time >= nextDayDate).ToList();

            WaterPressureReportDto dto = new WaterPressureReportDto();
            dto.FirstDayTime = string.Format("{0}     星期：{1}", startExportDate.Date.ToString("yyyy年MM月dd日"), GetChineseNumber(startExportDate.Date.DayOfWeek));
            dto.SecondDayTime = string.Format("{0}     星期：{1}", nextDayDate.ToString("yyyy年MM月dd日"), GetChineseNumber(nextDayDate.DayOfWeek));
            dto.FirstDay = GetWaterPressureMinuteData(firstDay, true, ref dto);
            dto.SecondDay = GetWaterPressureMinuteData(secondDay, false, ref dto);

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _waterPressurePath, dto);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("导出数据", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        private List<WaterPressureMinuteDataDto> GetWaterPressureMinuteData(List<HistoryData> data, bool firstDay, ref WaterPressureReportDto waterPressureReport)
        {
            List<WaterPressureMinuteDataDto> result = new List<WaterPressureMinuteDataDto>();
            var groups = data.GroupBy(x => x.Time.Minute);
            foreach (var group in groups)
            {
                WaterPressureMinuteDataDto waterPressureMinuteData = new WaterPressureMinuteDataDto();
                waterPressureMinuteData.Time = "：" + group.Key;

                foreach (var subGroup in group)
                {
                    switch (subGroup.Time.Hour)
                    {
                        case 0: waterPressureMinuteData.H0 = subGroup.Value; break;
                        case 1: waterPressureMinuteData.H1 = subGroup.Value; break;
                        case 2: waterPressureMinuteData.H2 = subGroup.Value; break;
                        case 3: waterPressureMinuteData.H3 = subGroup.Value; break;
                        case 4: waterPressureMinuteData.H4 = subGroup.Value; break;
                        case 5: waterPressureMinuteData.H5 = subGroup.Value; break;
                        case 6: waterPressureMinuteData.H6 = subGroup.Value; break;
                        case 7: waterPressureMinuteData.H7 = subGroup.Value; break;
                        case 8: waterPressureMinuteData.H8 = subGroup.Value; break;
                        case 9: waterPressureMinuteData.H9 = subGroup.Value; break;
                        case 10: waterPressureMinuteData.H10 = subGroup.Value; break;
                        case 11: waterPressureMinuteData.H11 = subGroup.Value; break;
                        case 12: waterPressureMinuteData.H12 = subGroup.Value; break;
                        case 13: waterPressureMinuteData.H13 = subGroup.Value; break;
                        case 14: waterPressureMinuteData.H14 = subGroup.Value; break;
                        case 15: waterPressureMinuteData.H15 = subGroup.Value; break;
                        case 16: waterPressureMinuteData.H16 = subGroup.Value; break;
                        case 17: waterPressureMinuteData.H17 = subGroup.Value; break;
                        case 18: waterPressureMinuteData.H18 = subGroup.Value; break;
                        case 19: waterPressureMinuteData.H19 = subGroup.Value; break;
                        case 20: waterPressureMinuteData.H20 = subGroup.Value; break;
                        case 21: waterPressureMinuteData.H21 = subGroup.Value; break;
                        case 22: waterPressureMinuteData.H22 = subGroup.Value; break;
                        case 23: waterPressureMinuteData.H23 = subGroup.Value; break;
                    }
                }
                result.Add(waterPressureMinuteData);
            }
            List<double?> averageValList = new List<double?>();
            WaterPressureMinuteDataDto averageWaterPressureMinuteData = new WaterPressureMinuteDataDto();
            averageWaterPressureMinuteData.Time = "平均";
            averageWaterPressureMinuteData.H0 = Round(result.Where(x => x.H0.HasValue).Average(x => x.H0));
            averageWaterPressureMinuteData.H1 = Round(result.Where(x => x.H1.HasValue).Average(x => x.H1));
            averageWaterPressureMinuteData.H2 = Round(result.Where(x => x.H2.HasValue).Average(x => x.H2));
            averageWaterPressureMinuteData.H3 = Round(result.Where(x => x.H3.HasValue).Average(x => x.H3));
            averageWaterPressureMinuteData.H4 = Round(result.Where(x => x.H4.HasValue).Average(x => x.H4));
            averageWaterPressureMinuteData.H5 = Round(result.Where(x => x.H5.HasValue).Average(x => x.H5));
            averageWaterPressureMinuteData.H6 = Round(result.Where(x => x.H6.HasValue).Average(x => x.H6));
            averageWaterPressureMinuteData.H7 = Round(result.Where(x => x.H7.HasValue).Average(x => x.H7));
            averageWaterPressureMinuteData.H8 = Round(result.Where(x => x.H8.HasValue).Average(x => x.H8));
            averageWaterPressureMinuteData.H9 = Round(result.Where(x => x.H9.HasValue).Average(x => x.H9));
            averageWaterPressureMinuteData.H10 = Round(result.Where(x => x.H10.HasValue).Average(x => x.H10));
            averageWaterPressureMinuteData.H11 = Round(result.Where(x => x.H11.HasValue).Average(x => x.H11));
            averageWaterPressureMinuteData.H12 = Round(result.Where(x => x.H12.HasValue).Average(x => x.H12));
            averageWaterPressureMinuteData.H13 = Round(result.Where(x => x.H13.HasValue).Average(x => x.H13));
            averageWaterPressureMinuteData.H14 = Round(result.Where(x => x.H14.HasValue).Average(x => x.H14));
            averageWaterPressureMinuteData.H15 = Round(result.Where(x => x.H15.HasValue).Average(x => x.H15));
            averageWaterPressureMinuteData.H16 = Round(result.Where(x => x.H16.HasValue).Average(x => x.H16));
            averageWaterPressureMinuteData.H17 = Round(result.Where(x => x.H17.HasValue).Average(x => x.H17));
            averageWaterPressureMinuteData.H18 = Round(result.Where(x => x.H18.HasValue).Average(x => x.H18));
            averageWaterPressureMinuteData.H19 = Round(result.Where(x => x.H19.HasValue).Average(x => x.H19));
            averageWaterPressureMinuteData.H20 = Round(result.Where(x => x.H20.HasValue).Average(x => x.H20));
            averageWaterPressureMinuteData.H21 = Round(result.Where(x => x.H21.HasValue).Average(x => x.H21));
            averageWaterPressureMinuteData.H22 = Round(result.Where(x => x.H22.HasValue).Average(x => x.H22));
            averageWaterPressureMinuteData.H23 = Round(result.Where(x => x.H23.HasValue).Average(x => x.H23));

            averageValList.Add(averageWaterPressureMinuteData.H0);
            averageValList.Add(averageWaterPressureMinuteData.H1);
            averageValList.Add(averageWaterPressureMinuteData.H2);
            averageValList.Add(averageWaterPressureMinuteData.H3);
            averageValList.Add(averageWaterPressureMinuteData.H4);
            averageValList.Add(averageWaterPressureMinuteData.H5);
            averageValList.Add(averageWaterPressureMinuteData.H6);
            averageValList.Add(averageWaterPressureMinuteData.H7);
            averageValList.Add(averageWaterPressureMinuteData.H8);
            averageValList.Add(averageWaterPressureMinuteData.H9);
            averageValList.Add(averageWaterPressureMinuteData.H10);
            averageValList.Add(averageWaterPressureMinuteData.H11);
            averageValList.Add(averageWaterPressureMinuteData.H12);
            averageValList.Add(averageWaterPressureMinuteData.H13);
            averageValList.Add(averageWaterPressureMinuteData.H14);
            averageValList.Add(averageWaterPressureMinuteData.H15);
            averageValList.Add(averageWaterPressureMinuteData.H16);
            averageValList.Add(averageWaterPressureMinuteData.H17);
            averageValList.Add(averageWaterPressureMinuteData.H18);
            averageValList.Add(averageWaterPressureMinuteData.H19);
            averageValList.Add(averageWaterPressureMinuteData.H20);
            averageValList.Add(averageWaterPressureMinuteData.H21);
            averageValList.Add(averageWaterPressureMinuteData.H22);
            averageValList.Add(averageWaterPressureMinuteData.H23);

            result.Add(averageWaterPressureMinuteData);

            #region 设置WaterPressureReportDto统计值

            var existingData = data.Where(x => x.Value.HasValue);
            if (existingData.Any())
            {

                if (firstDay)
                {
                    waterPressureReport.FirstDayAverageVal = Round(existingData.Average(x => x.Value));
                    waterPressureReport.FirstDayMaxVal = Round(existingData.Max(x => x.Value));
                    waterPressureReport.FirstDayMinVal = Round(existingData.Min(x => x.Value));
                }
                else
                {
                    waterPressureReport.SecondDayAverageVal = Round(existingData.Average(x => x.Value));
                    waterPressureReport.SecondDayMaxVal = Round(existingData.Max(x => x.Value));
                    waterPressureReport.SecondDayMinVal = Round(existingData.Min(x => x.Value));
                }
            }
            var existingAverageValData = averageValList.Where(x => x.HasValue);
            if (existingAverageValData.Any())
            {
                if (firstDay)
                {
                    waterPressureReport.FirstDayMaxHourlyVal = Round(existingAverageValData.Max(x => x.Value));
                    waterPressureReport.FirstDayMinHourlyVal = Round(existingAverageValData.Min(x => x.Value));
                }
                else
                {
                    waterPressureReport.SecondDayMaxHourlyVal = Round(existingAverageValData.Max(x => x.Value));
                    waterPressureReport.SecondDayMinHourlyVal = Round(existingAverageValData.Min(x => x.Value));
                }
            }

            #endregion

            return result;
        }

        /// <summary>
        /// 保留三位小数
        /// </summary>
        /// <param name="val"></param>
        /// <returns></returns>
        private double? Round(double? val)
        {
            if (val.HasValue)
            {
                return Math.Round(val.Value, 3);
            }
            return val;
        }

        private string GetChineseNumber(DayOfWeek dow)
        {
            string result;
            switch (dow)
            {
                case DayOfWeek.Monday: result = "一"; break;
                case DayOfWeek.Tuesday: result = "二"; break;
                case DayOfWeek.Wednesday: result = "三"; break;
                case DayOfWeek.Thursday: result = "四"; break;
                case DayOfWeek.Friday: result = "五"; break;
                case DayOfWeek.Saturday: result = "六"; break;
                case DayOfWeek.Sunday: result = "日"; break;
                default: result = string.Empty; break;
            }
            return result;
        }

        #region 私有方法

        private ISelect<BasicStation> CreateBasicStationSelector(FilterBasicStationDto dto)
        {
            return _stationRepository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .WhereIf(!dto.Code.IsNullOrWhiteSpace(), x => x.Code.StartsWith(dto.Code))
                .WhereIf(!dto.Pinyin.IsNullOrWhiteSpace(), x => x.Pinyin.Contains(dto.Pinyin))
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId.Equals(dto.ParentId))
                .WhereIf(dto.LevelValue.HasValue, x => x.LevelValue.Equals(dto.LevelValue));
        }

        private void ApplyBasicStationSorting(ISelect<BasicStation> selector, FilterBasicStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.SerialNumber);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                default: selector.OrderByDescending(x => x.SerialNumber); break;
            }
        }

        private void ApplyParameterSorting(ISelect<BasicSensorParameter> selector, FilterParameterDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "standardcode asc": selector.OrderBy(x => x.StandardCode); break;
                case "standardcode desc": selector.OrderByDescending(x => x.StandardCode); break;
                default: selector.OrderBy(x => x.SerialNumber); break;
            }
        }

        #endregion

        private readonly List<long> _parameterIdList = new List<long>() {
            502913345410699264L,
            502913565976563712L,
            504229567620321280L,
            502907691941892096L,
            502932273285435392L,
            502927545264640000L,
            502921826347913216L,
            502920655575060480L,
            415550958618152960L,
            509845989906059264L,//1号格栅累计运行小时
            415910289494642688L,
            509846636504158208L,//2号格栅累计运行小时
            511684159987650560L,//除臭设备运行状态
            502480962681180160L,
            509844429541085184L,//1号潜污泵累计运行小时
            502905787719487488L,
            360499930105778124L,
            509845104312324096L,//2号潜污泵累计运行小时
            502906151764103168L,
            502481314721697792L,
            509845588389531648L,//3号潜污泵累计运行小时
            502906775025094656L,
            511684998563237888L,//除臭设备累计运行时间
        };

    }
}
