using Abp.Application.Services;
using Abp.AutoMapper;
using Abp.Extensions;
using AutoMapper;
using CSRedis;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 同步缓存数据
    /// </summary>
    public class SyncCacheDataAppService : ApplicationService, ISyncCacheDataAppService
    {
        private const string ALARM_RULE = "AlarmRule:";

        private const string PARSE_RULE = "ParseRule:";

        private const string PARSE_RULE_LIST = "ParseRuleList";

        private const string PARSE_RULE_CHANNEL = "ParseRuleChannel";

        private const string ACQUISITION_DEVICE = "MainAcquisitionDevice";

        private readonly IBasicStationRepository _stationRepository;

        private readonly IBasicAcquisitionDeviceRepository _acquisitionDeviceRepository;

        private readonly IParseValueRuleRepository _parseValueRuleRepository;

        private readonly IParseTextRuleRepository _parseTextRuleRepository;

        private readonly IBasicSensorParameterRepository _sensorParameterRepository;

        private readonly IAlarmRuleRepository _alarmRuleRepository;

        private readonly IBasicMonitoringPointRepository _monitoringPointRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public SyncCacheDataAppService(IBasicStationRepository stationRepository,
            IBasicAcquisitionDeviceRepository acquisitionDeviceRepository,
            IParseValueRuleRepository parseValueRuleRepository,
            IParseTextRuleRepository parseTextRuleRepository,
            IBasicSensorParameterRepository sensorParameterRepository,
            IAlarmRuleRepository alarmRuleRepository,
            IBasicMonitoringPointRepository monitoringPointRepository
            )
        {
            _stationRepository = stationRepository;
            _acquisitionDeviceRepository = acquisitionDeviceRepository;
            _parseValueRuleRepository = parseValueRuleRepository;
            _parseTextRuleRepository = parseTextRuleRepository;
            _sensorParameterRepository = sensorParameterRepository;
            _alarmRuleRepository = alarmRuleRepository;
            _monitoringPointRepository = monitoringPointRepository;
        }


        /// <summary>
        /// 同步数据
        /// </summary>
        /// <returns></returns>
        public bool SyncToCache()
        {
            SyncStationAndParameter();
            SyncRule();
            SyncAlarmRule();
            return true;
        }


        /// <summary>
        /// 同步规则
        /// </summary>
        private void SyncRule()
        {
            //刪除规则的list
            RedisHelper.LTrim(PARSE_RULE_LIST, 1, 0);
            //刪除所有规则
            string[] keys = RedisHelper.Keys($"{PARSE_RULE}:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }

            var parseValueRuleList = _parseValueRuleRepository.Select.ToList();
            if (parseValueRuleList.Any())
            {
                parseValueRuleList.ForEach(x =>
                {
                    string functionName = string.Format("fn{0}", x.Id);
                    string sourceCode = x.SourceCode.Replace("process(", string.Format("{0}(", functionName));
                    RedisHelper.LPush(PARSE_RULE_LIST, sourceCode);
                    RedisHelper.Set($"{PARSE_RULE}{functionName}", sourceCode);
                });
            }

            var parseTextRuleList = _parseTextRuleRepository.Select.ToList();
            if (parseTextRuleList.Any())
            {
                parseTextRuleList.ForEach(x =>
                {
                    string functionName = string.Format("fn{0}", x.Id);
                    string sourceCode = x.SourceCode.Replace("process(", string.Format("{0}(", functionName));
                    RedisHelper.LPush(PARSE_RULE_LIST, sourceCode);
                    RedisHelper.Set($"{PARSE_RULE}{functionName}", sourceCode);
                });
            }

            RedisHelper.Publish(PARSE_RULE_CHANNEL, DateTime.Now.ToString());
        }

        private void SyncStationAndParameter()
        {
            var stationList = _stationRepository.Select
                .IncludeMany(x => x.ParameterList, then => then.Include(p => p.MonitoringPoint).Include(p => p.ParameterType).Where(p => p.IsEnabled == true).OrderBy(p => p.SerialNumber).OrderBy(p => p.StandardCode))
                .Where(x => x.LevelValue == 4 && x.IsEnabled == true && !string.IsNullOrEmpty(x.ReportedCode)).ToList();

            #region 清除Redis数据
            string[] keys = RedisHelper.Keys("Station:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }
            keys = RedisHelper.Keys("Structure:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }

            //RptPoint缓存要立即删除，后面要遍历站点追加值
            keys = RedisHelper.Keys("RptPoint:*");
            RedisHelper.Del(keys);

            keys = RedisHelper.Keys("Parameter:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }

            keys = RedisHelper.Keys("RptCode:*");
            RedisHelper.Del(keys);
            #endregion

            stationList.ForEach(s =>
            {
                //厂站缓存
                SimpleStationDto simpleStationDto = new SimpleStationDto()
                {
                    Id = s.Id,
                    Code = s.Code,
                    Name = s.Name,
                    ReportedCode = s.ReportedCode,
                    ParentId = s.ParentId,
                    IsEnabled = s.IsEnabled,
                    IsTop = s.IsTop
                };
                RedisHelper.Set($"Station:{s.Id}", simpleStationDto, -1);

                //构筑物缓存
                var structureIdList = s.ParameterList.Where(x => x.MonitoringPointId.HasValue).Select(x => x.MonitoringPointId.Value).Distinct().ToList();
                if (structureIdList.Any())
                {
                    var monitoringPointList = _monitoringPointRepository.Where(x => structureIdList.Contains(x.Id)).ToList();
                    foreach (var monitoringPoint in monitoringPointList)
                    {
                        BasicMonitoringPointDto basicMonitoringPointDto = ObjectMapper.Map<BasicMonitoringPointDto>(monitoringPoint);
                        RedisHelper.Set($"Structure:{basicMonitoringPointDto.Id}", basicMonitoringPointDto, -1);
                    }
                }

                #region (名称不是“构筑物”的管网)监测点和站点ReportedCode值的缓存

                var monitoringPointCodeList = _monitoringPointRepository.Select
                    .Where(mp => mp.TypeName != "构筑物" && !string.IsNullOrWhiteSpace(mp.Code) && mp.StationId == s.Id && mp.IsEnabled == true && mp.IsTop == true)
                    .ToList((mp) => mp.Code.Trim()).Distinct();
                foreach (var monitoringPointCode in monitoringPointCodeList)
                {
                    string rptPointKey = $"RptPoint:{monitoringPointCode}";
                    var existStationCodeList = RedisHelper.Get<List<string>>(rptPointKey);
                    if (existStationCodeList != null)
                    {
                        existStationCodeList.Add(s.ReportedCode.Trim());
                    }
                    else
                    {
                        existStationCodeList = new List<string>() { s.ReportedCode.Trim() };
                    }
                    RedisHelper.Set(rptPointKey, existStationCodeList, -1);
                }

                #endregion

                //遍历ParameterList，ReportedCode和ParameterOne-ParameterFive
                foreach (BasicSensorParameter basicSensorParameter in s.ParameterList)
                {
                    SimpleParameterDto simpleParameterDto = ConvertToDto(basicSensorParameter, s.ReportedCode);
                    if (simpleParameterDto.ParseValueFn.IsNullOrWhiteSpace() && basicSensorParameter.ReportedCode.IsNullOrWhiteSpace())
                    {
                        //无转换值规则，ReportedCode为空时不处理
                        continue;
                    }
                    else if (!simpleParameterDto.ParseValueFn.IsNullOrWhiteSpace() && !simpleParameterDto.ChildParameterList.Any())
                    {
                        //有换值规则，ChildParameterList为空时不处理
                        continue;
                    }
                    //缓存参数
                    RedisHelper.Set($"Parameter:{simpleParameterDto.Id}", simpleParameterDto, -1);

                    //根据ReportedCode缓存参数列表
                    string key = $"RptCode:{s.ReportedCode}:{simpleParameterDto.ReportedCode}";
                    if (simpleParameterDto.ParseValueFn.IsNullOrWhiteSpace())
                    {
                        //无转换规则
                        List<SimpleParameterDto> currentList = new List<SimpleParameterDto>();
                        if (RedisHelper.Exists(key))
                        {
                            currentList = RedisHelper.Get<List<SimpleParameterDto>>(key);
                        }
                        currentList.Add(simpleParameterDto);
                        RedisHelper.Set(key, currentList, -1);
                    }
                    else
                    {
                        //有转换规则
                        foreach (var childParameter in simpleParameterDto.ChildParameterList)
                        {
                            key = $"RptCode:{s.ReportedCode}:{childParameter.ReportedCode}";
                            List<SimpleParameterDto> currentList = new List<SimpleParameterDto>();
                            if (RedisHelper.Exists(key))
                            {
                                currentList = RedisHelper.Get<List<SimpleParameterDto>>(key);
                            }
                            currentList.Add(simpleParameterDto);
                            RedisHelper.Set(key, currentList, -1);
                        }
                    }
                }
            });
        }


        /// <summary>
        /// 同步报警规则
        /// </summary>
        private void SyncAlarmRule()
        {
            //刪除所有规则
            string[] keys = RedisHelper.Keys($"{ALARM_RULE}:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }
            var alarmRuleList = _alarmRuleRepository.Select.Where(x => x.IsEnabled == true).ToList();
            if (alarmRuleList.Any())
            {
                alarmRuleList.ForEach(x =>
                {
                    RedisHelper.Set($"{ALARM_RULE}{x.Id}", x);
                });
            }
        }

        /// <summary>
        /// 转换成SimpleParameterDto
        /// </summary>
        /// <param name="p"></param>
        /// <param name="stationReportedCode"></param>
        /// <returns></returns>
        private SimpleParameterDto ConvertToDto(BasicSensorParameter p, string stationReportedCode)
        {
            SimpleParameterDto result = new SimpleParameterDto()
            {
                Id = p.Id.ToString(),
                AlarmRuleId = p.AlarmRuleId,
                StationId = p.StationId,
                StationReportedCode = stationReportedCode,
                StationName = p.Station.Name,
                StructureId = p.MonitoringPointId,
                StructureName = p.MonitoringPointName,
                NoteName = p.NoteName,
                TagName = p.TagName,
                GroupName = p.GroupName,
                GroupSerialNumber = p.GroupSerialNumber,
                Code = p.StandardCode,
                ReportedCode = p.ReportedCode,
                DataType = p.DataType,
                Unit = p.Unit,
                ReferenceUpperLimit = p.ReferenceUpperLimit,
                ReferenceLowerLimit = p.ReferenceLowerLimit,
                ChildParameterList = new List<ChildParameterDto>()
            };
            //处理规则名称
            if (p.ParseValueRuleId.HasValue)
            {
                result.ParseValueFn = $"fn{p.ParseValueRuleId}";
            }
            if (p.ParseTextRuleId.HasValue)
            {
                result.ParseTextFn = $"fn{p.ParseTextRuleId}";
            }
            //处理DataFormat
            if (p.DataPrecision.HasValue && p.DataPrecision.Value >= 0)
            {
                if (p.DataPrecision.Value == 0)
                {
                    result.DataFormat = "0";
                }
                else
                {
                    StringBuilder dataFormat = new StringBuilder("0.");
                    for (int i = 1; i <= p.DataPrecision.Value; i++)
                    {
                        dataFormat.Append("#");
                    }
                    result.DataFormat = dataFormat.ToString();
                }
            }
            //处理ChildParameter
            if (!p.ParameterOne.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterOne, SerialNumber = 1 });
            }
            if (!p.ParameterTwo.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterTwo, SerialNumber = 2 });
            }
            if (!p.ParameterThree.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterThree, SerialNumber = 3 });
            }
            if (!p.ParameterFour.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterFour, SerialNumber = 4 });
            }
            if (!p.ParameterFive.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterFive, SerialNumber = 5 });
            }
            if (!p.ParameterSix.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterSix, SerialNumber = 6 });
            }
            if (!p.ParameterSeven.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterSeven, SerialNumber = 7 });
            }
            if (!p.ParameterEight.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterEight, SerialNumber = 8 });
            }
            if (!p.ParameterNine.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterNine, SerialNumber = 9 });
            }
            if (!p.ParameterTen.IsNullOrWhiteSpace())
            {
                result.ChildParameterList.Add(new ChildParameterDto() { ReportedCode = p.ParameterTen, SerialNumber = 10 });
            }
            return result;
        }
    }
}
