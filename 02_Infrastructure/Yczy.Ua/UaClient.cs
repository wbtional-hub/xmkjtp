using Abp.Extensions;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Workstation.ServiceModel.Ua;
using Workstation.ServiceModel.Ua.Channels;

namespace Yczy.Ua
{
    /// <summary>
    /// UaClient
    /// </summary>
    public class UaClient : IUaClient
    {
        private const string DATA_TYPE_PARSED = "parsed";

        private static UaTcpSessionChannel _channel;

        /// <summary>
        /// 初始化
        /// </summary>
        /// <returns></returns>
        public static void Init()
        {
            var clientDescription = new ApplicationDescription
            {
                ApplicationName = "Kep.UaClient",
                ApplicationUri = $"urn:{System.Net.Dns.GetHostName()}:Kep.UaClient.FeatureTests",
                ApplicationType = ApplicationType.Client
            };

            string opcServerUrl = ConfigurationManager.AppSettings["OpcServerUrl"];
            string opcUsername = ConfigurationManager.AppSettings["OpcUsername"];
            string opcPassword = ConfigurationManager.AppSettings["OpcPassword"];

            IUserIdentity identity;
            if (string.IsNullOrWhiteSpace(opcUsername) || string.IsNullOrWhiteSpace(opcPassword))
            {
                identity = new AnonymousIdentity();
            }
            else
            {
                identity = new UserNameIdentity(opcUsername, opcPassword);
            }

            try
            {
                _channel = new UaTcpSessionChannel(
                    clientDescription,
                    null, // no x509 certificates
                    identity,
                    opcServerUrl,
                    SecurityPolicyUris.None
                );
            }
            catch (Exception ex)
            {
                string msg = ex.Message;
            }
        }

        /// <summary>
        /// 读取数据
        /// </summary>
        /// <param name="data"></param>
        /// <param name="number"></param>
        /// <returns></returns>
        public async Task ReadData(List<MonitoringData> data, short number = 0)
        {
            try
            {
                //记录取值排序使用
                Dictionary<long, SortedList<int, int>> dict = new Dictionary<long, SortedList<int, int>>();
                int index = 0;

                #region 准备List<ReadValueId>  id,number
                int count = data.Count;
                List<ReadValueId> list = new List<ReadValueId>();
                for (int i = 0; i < count; i++)
                {
                    if (data[i].DataType != DATA_TYPE_PARSED)
                    {
                        //非解析量
                        list.Add(new ReadValueId
                        {
                            NodeId = NodeId.Parse(data[i].Code),
                            AttributeId = AttributeIds.Value
                        });
                        SortedList<int, int> flag = new SortedList<int, int>();
                        flag.Add(0, index);
                        dict.Add(data[i].Id, flag);
                        index++;
                    }
                    else
                    {
                        //解析量
                        int tagCount = data[i].TagList.Count();
                        SortedList<int, int> flag = new SortedList<int, int>();
                        for (int m = 0; m < tagCount; m++)
                        {
                            string tag = data[i].TagList[m];
                            if (!tag.IsNullOrWhiteSpace())
                            {
                                list.Add(new ReadValueId
                                {
                                    NodeId = NodeId.Parse(tag),
                                    AttributeId = AttributeIds.Value
                                });
                                flag.Add(m, index);
                                index++;
                            }
                        }
                        dict.Add(data[i].Id, flag);
                    }
                }
                #endregion

                var readRequest = new ReadRequest
                {
                    NodesToRead = list.ToArray()
                };
                await _channel.OpenAsync();
                var readResult = await _channel.ReadAsync(readRequest);

                foreach (var item in dict)
                {
                    long id = item.Key;
                    var firstValueIndex = item.Value.First().Value;
                    var monitoringData = data.Where(x => x.Id == id).First();
                    if (monitoringData.DataType != DATA_TYPE_PARSED)
                    {
                        //非解析量
                        DataValue dv = readResult.Results[firstValueIndex];
                        if (StatusCode.IsGood(dv.StatusCode))
                        {
                            monitoringData.Time = dv.SourceTimestamp;
                            monitoringData.Value = ConversionUtil.ConvertToDouble(dv.GetValue(), dv.Variant.Type);
                        }
                    }
                    else
                    {
                        //解析量
                        object[] valueList = new object[5];
                        foreach (var kv in item.Value)
                        {
                            int localIndex = kv.Key;
                            int globalIndex = kv.Value;
                            DataValue dv = readResult.Results[globalIndex];
                            if (StatusCode.IsGood(dv.StatusCode))
                            {
                                if (monitoringData.Time.HasValue && dv.SourceTimestamp > monitoringData.Time.Value)
                                {
                                    monitoringData.Time = dv.SourceTimestamp.ToLocalTime();
                                }
                                else
                                {
                                    monitoringData.Time = dv.SourceTimestamp.ToLocalTime();
                                }
                                valueList[localIndex] = ConversionUtil.ConvertToDouble(dv.GetValue(), dv.Variant.Type);
                            }
                        }
                        monitoringData.ValueList = valueList;
                    }
                }

                //int len = readResult.Results.Length;
                //for (int j = 0; j < len; j++)
                //{
                //    DataValue dv = readResult.Results[j];
                //    if (StatusCode.IsGood(dv.StatusCode))
                //    {
                //        data[j].Time = dv.SourceTimestamp;
                //        data[j].Value = ConversionUtil.ConvertToDouble(dv.GetValue(), dv.Variant.Type);
                //    }
                //}
                await _channel.CloseAsync();
            }
            catch (System.Net.Sockets.SocketException ex)
            {
                //无法连接的网络
                if (ex.ErrorCode == 10051)
                {
                    await _channel.AbortAsync();
                }
            }
            catch (Exception ex)
            {
                //Channel销毁
                if (ex.Message == "Channel disposed." && number < 3)
                {
                    number++;
                    Init();
                    await ReadData(data, number);
                }
                else
                {
                    await _channel.AbortAsync();
                }
            }
        }
    }
}
