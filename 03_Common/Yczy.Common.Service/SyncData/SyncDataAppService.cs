using Abp.Application.Services;
using Abp.Extensions;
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
    /// 同步数据服务
    /// </summary>
    public class SyncDataAppService : ApplicationService, ISyncDataAppService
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

        //管网编码
        private static readonly List<string> _pipeCodeList = new List<string>() { "301201", "301202", "302201", "302202", "303201", "304201", "304202", "304203", "304204", "304206", "304207", "305201" };

        /// <summary>
        /// 构造函数
        /// </summary>
        public SyncDataAppService(IBasicStationRepository stationRepository,
            IBasicAcquisitionDeviceRepository acquisitionDeviceRepository,
            IParseValueRuleRepository parseValueRuleRepository,
            IParseTextRuleRepository parseTextRuleRepository,
            IBasicSensorParameterRepository sensorParameterRepository,
            IAlarmRuleRepository alarmRuleRepository
            )
        {
            _stationRepository = stationRepository;
            _acquisitionDeviceRepository = acquisitionDeviceRepository;
            _parseValueRuleRepository = parseValueRuleRepository;
            _parseTextRuleRepository = parseTextRuleRepository;
            _sensorParameterRepository = sensorParameterRepository;
            _alarmRuleRepository = alarmRuleRepository;
        }

        /// <summary>
        /// 同步到缓存
        /// </summary>
        /// <returns></returns>
        /// <exception cref="NotImplementedException"></exception>
        public bool SyncToCache()
        {
            SyncStationAndParameter();
            SyncStructure();
            SyncAcquisitionDevice();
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
                .IncludeMany(x => x.ParameterList, then => then.Include(p => p.ParameterType).Where(p => p.IsEnabled == true).OrderBy(p => p.SerialNumber).OrderBy(p => p.StandardCode))
                .Where(x => x.LevelValue == 4 && x.IsEnabled == true && !string.IsNullOrEmpty(x.ReportedCode)).ToList();

            //设置延时过期
            string[] keys = RedisHelper.Keys("Station:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }
            keys = RedisHelper.Keys("PipeStation:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }
            keys = RedisHelper.Keys("Parameter:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }
            keys = RedisHelper.Keys("PipeParameter:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }

            stationList.ForEach(s =>
            {
                if (_pipeCodeList.Contains(s.Code))
                {
                    //管网参数
                    s.ParameterList.ForEach(p =>
                    {
                        string cachedPipeStationKey = $"PipeStation:{p.StructureNo}";
                        RedisHelper.Set(cachedPipeStationKey, true, -1);
                        CacheMainParameterList($"PipeParameter:{p.ReportedCode}", ConvertToDto(p));
                    });
                }
                else
                {
                    //厂站位号
                    RedisHelper.Set($"Station:{s.ReportedCode}", new MainStationDto() { Id = s.Id.ToString(), Code = s.Code }, -1);
                    s.ParameterList.ForEach(p =>
                    {
                        string parameterCode = string.IsNullOrWhiteSpace(p.ReportedCode) ? p.Id.ToString() : p.ReportedCode;
                        RedisHelper.Set($"Parameter:{s.ReportedCode}:{parameterCode}", ConvertToDto(p), -1);

                        //Kep使用
                        RedisHelper.Set($"KepParameter:{p.Id.ToString()}", ConvertToDto(p), -1);

                        string id = $"KepParameter:{p.Id.ToString()}";
                        //Gate使用
                        if (!p.ReportedCode.IsNullOrWhiteSpace())
                        {
                            RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ReportedCode}", id, -1);
                        }
                        else
                        {
                            if (!p.ParameterOne.IsNullOrWhiteSpace())
                            {
                                RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ParameterOne}", id, -1);
                            }
                            if (!p.ParameterTwo.IsNullOrWhiteSpace())
                            {
                                RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ParameterTwo}", id, -1);
                            }
                            if (!p.ParameterThree.IsNullOrWhiteSpace())
                            {
                                RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ParameterThree}", id, -1);
                            }
                            if (!p.ParameterFour.IsNullOrWhiteSpace())
                            {
                                RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ParameterFour}", id, -1);
                            }
                            if (!p.ParameterFive.IsNullOrWhiteSpace())
                            {
                                RedisHelper.Set($"Gate:{s.ReportedCode}:{p.ParameterFive}", id, -1);
                            }
                        }
                    });
                }
            });
        }


        /// <summary>
        /// 同步构筑物
        /// </summary>
        private void SyncStructure()
        {
            //刪除每个构筑物下的缓存
            string[] keys = RedisHelper.Keys("KepStructure:*");
            foreach (string key in keys)
            {
                RedisHelper.Expire(key, 10);
            }

            //keys = RedisHelper.Keys("KepParameter:*");
            //foreach (string key in keys)
            //{
            //    RedisHelper.Expire(key, 10);
            //}

            var stationList = _sensorParameterRepository.Select
                .Include(x => x.Station)
                .Where(p => p.IsEnabled == true && p.Station.IsEnabled == true && p.Station.LevelValue == 4)
                .OrderBy(x => x.Station.Code)
                .ToList(x => x.StationId)
                .Distinct();

            List<string> structureKeyList = new List<string>();
            foreach (long stationId in stationList)
            {
                var groups = _sensorParameterRepository.Select
                    .Where(x => x.StationId == stationId)
                    .GroupBy(a => new { a.StructureTypeId, a.StructureNo })
                    .OrderBy(a => a.Key.StructureTypeId)
                    .OrderBy(a => a.Key.StructureNo)
                    .ToList(a => new { StructureTypeId = a.Key.StructureTypeId, StructureNo = a.Key.StructureNo });
                foreach (var groupDetails in groups)
                {
                    var idList = _sensorParameterRepository.Select
                        .Where(p => p.StationId == stationId && p.IsEnabled == true && p.StructureTypeId == groupDetails.StructureTypeId && p.StructureNo == groupDetails.StructureNo)
                        .OrderBy(p => p.SerialNumber).OrderBy(p => p.StandardCode)
                        .ToList(p => string.Concat("KepParameter:", p.Id.ToString()));

                    string structureTypeId = groupDetails.StructureTypeId.ToString();
                    if (structureTypeId.Length < 2)
                    {
                        structureTypeId = structureTypeId.PadLeft(2, '0');
                    }
                    string key = $"KepStructure:{stationId}{structureTypeId}{groupDetails.StructureNo}";
                    structureKeyList.Add(key);
                    RedisHelper.Set(key, idList, -1);
                }
            }
            RedisHelper.Set("KepStructure", structureKeyList, -1);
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
        /// 转换成Dto
        /// </summary>
        /// <param name="p"></param>
        /// <returns></returns>
        private MainParameterDto ConvertToDto(BasicSensorParameter p)
        {
            MainParameterDto mainParameter = new MainParameterDto()
            {
                Id = p.Id.ToString(),
                AlarmRuleId = p.AlarmRuleId,
                StationId = p.StationId.ToString(),
                StationName = p.Station.Name,
                ParameterName = p.NoteName,
                Code = p.StandardCode,
                ReportedCode = p.ReportedCode,
                DataType = p.DataType,
                Unit = p.Unit,
                ReferenceUpperLimit = p.ReferenceUpperLimit,
                ReferenceLowerLimit = p.ReferenceLowerLimit,
                ParameterOne = p.ParameterOne,
                ParameterTwo = p.ParameterTwo,
                ParameterThree = p.ParameterThree,
                ParameterFour = p.ParameterFour,
                ParameterFive = p.ParameterFive
            };
            //处理规则名称
            if (p.ParseValueRuleId.HasValue)
            {
                mainParameter.ParseValueFn = $"fn{p.ParseValueRuleId}";
            }
            if (p.ParseTextRuleId.HasValue)
            {
                mainParameter.ParseTextFn = $"fn{p.ParseTextRuleId}";
            }
            //处理DataFormat
            if (p.DataPrecision.HasValue && p.DataPrecision.Value >= 0)
            {
                if (p.DataPrecision.Value == 0)
                {
                    mainParameter.DataFormat = "0";
                }
                else
                {
                    StringBuilder dataFormat = new StringBuilder("0.");
                    for (int i = 1; i <= p.DataPrecision.Value; i++)
                    {
                        dataFormat.Append("#");
                    }
                    mainParameter.DataFormat = dataFormat.ToString();
                }
            }
            return mainParameter;
        }


        /// <summary>
        /// 缓存数据
        /// </summary>
        private void CacheMainParameterList(string cachedKey, MainParameterDto mainParameter)
        {
            List<MainParameterDto> mainParameterList = RedisHelper.Get<List<MainParameterDto>>(cachedKey);
            if (mainParameterList == null)
            {
                mainParameterList = new List<MainParameterDto>();
            }
            mainParameterList.Add(mainParameter);
            RedisHelper.Set(cachedKey, mainParameterList, -1);
        }


        /// <summary>
        /// 同步采集设备
        /// </summary>
        private void SyncAcquisitionDevice()
        {
            var entityList = _acquisitionDeviceRepository.Select.Where(x => x.IsEnabled == true).ToList();
            if (!entityList.Any())
            {
                return;
            }
            var dtoList = this.ObjectMapper.Map<List<MainAcquisitionDeviceDto>>(entityList);
            string conn = ConfigurationManager.AppSettings["DataCenterRedis"];
            using (CSRedisClient client = new CSRedisClient(conn))
            {
                client.Set(ACQUISITION_DEVICE, dtoList);
            }
        }
    }
}
