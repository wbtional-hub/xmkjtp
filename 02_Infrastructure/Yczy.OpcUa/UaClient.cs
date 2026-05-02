using Abp.Extensions;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Opc.UaFx;
using Opc.UaFx.Client;

namespace Yczy.OpcUa
{
    /// <summary>
    /// UaClient
    /// </summary>
    public class UaClient : IUaClient
    {
        private const string DATA_TYPE_PARSED = "parsed";

        private static OpcClient _client;

        /// <summary>
        /// 初始化
        /// </summary>
        /// <returns></returns>
        public static void Init()
        {
            Opc.UaFx.Client.Licenser.LicenseKey = "AALOERR5OO7EKFNQCABINGCH6TYOVHPLFC2QCUUAYLKYL5JHZVDF4RIJYKHU6EOTAKY5AOOHB6X4GYVDIPKJ6OZ2NEATDMRA2744P4PLPDMFWLEY6JNDDZ4R7WXSUJ6YWRCNESSK6KGLJ7HHKE67XYGYJJ2GHTJAHEGLH4NQMCDLJITKZ7MLIQC3M7M35WK4DMBBIQWXUNF2ERIGIE6CEYABZJBNHQJSAY2HSI76RIZHZTAJAHWXQUOUVKCXMTVKKFP76X3EZ62MM5AX7OOXLRVAAKKJSGGIHG7GJLRUNP3RGYF3Z6J24PP2RJNMJKED33XGEEGEUXA6LM6PDYRSOEZZRP3WWBWSMFMETHZSDEYKGVLA3HMHSKEDFBUT4TQWPIJBAJD7PC6ESB47ZOXBDNTDYSJXL677DNNWTXMJOES5PB5AVOGM7CFTL23WS75NVY6EDI7EILZF5NSGUKTEX56ZAHGO3EJSDZB3AWQEKLPP7ROAVUKDZX4D3CLXAWWVOY76L2ZPYM3Y6QBNQ4TTCCMZM46M4LU7GI7EYK65ZQBN4RZV2GCUXSEHCYHNZSJDU6CA4GTR4IOLMYW7FE5TLGPYDVU5MP76ZPLLWLEO5IWBSI4E52FQI7JMSFCWN7AYWHQW6FCILQLR5KEVT7KUMHWE3SMJJU23AJVPXUHEM543LSWE5AWS3MRZ4QB7DPHE3XKLOXBIYGTPAEP3YG52CHCEZY6YFHZQPJFDCY6TKTLEFBTI6EOXTU5SX425DVAFZWTXCF5UWKLPLVUBAZKSMKDB3VCKKRF3MXXWC6ANGWZRM5YUVKZT7K6ZANLZL7LAWSPTJDLFL44GUNUNSML7DOSIXLJLBCUTKKZIU5577WIJPDXRCALAW4P6TOBYR7XWBVCU3Q37IX6HLZTUEB7DHH25XSTWNE55GPQCAQTTRHF3B54IUTDGQIT5ZI3QUAJ2MIONZALJJNCHTIHEOOK72IPLIUGJW2T4QSEQZUOBYQD2PWWUVX3K6F6JOZBWBI4BH6HDOCO6ZFCVLQ3PHCGJZNWOMU6K5CYKHZ2YPB7HOFVWEFISDGTIVZNBFDSZ4QTRHBGRA7AFLTVHG4ARD7R6OE6K2OHZAGE4SKPQFICHCRXWHFVTTA5PWMGVLEB3FVVKNPX4UL3JP3IZEOELPKUA6S7VAU3GQNBPDFZD4AJXQ7OJH33CWVMHVUFUAPT4YZIU";

            //string opcServerUrl = ConfigurationManager.AppSettings["OpcServerUrl"];
            //string opcUsername = ConfigurationManager.AppSettings["OpcUsername"];
            //string opcPassword = ConfigurationManager.AppSettings["OpcPassword"];
            //OpcSecurityPolicy osp = new OpcSecurityPolicy(OpcSecurityMode.None);
            //_client = new OpcClient(opcServerUrl, osp);
            //if (!string.IsNullOrWhiteSpace(opcUsername) && !string.IsNullOrWhiteSpace(opcPassword))
            //{
            //    _client.Security.UserIdentity = new OpcClientIdentity(opcUsername, opcPassword);
            //}
            //_client.Connect();
            //OpcValue val = _client.ReadNode("i=2258");
        }

        public static void Shutdown()
        {
            _client.Disconnect();
        }

        /// <summary>
        /// 读取数据
        /// </summary>
        /// <param name="data"></param>
        /// <param name="number"></param>
        /// <returns></returns>
        public void ReadData(List<MonitoringData> data, short number = 0)
        {
            try
            {
                //记录取值排序使用
                Dictionary<long, SortedList<int, int>> dict = new Dictionary<long, SortedList<int, int>>();
                int index = 0;

                #region 准备List<OpcReadNode>  id,number
                int count = data.Count;
                List<OpcReadNode> list = new List<OpcReadNode>();
                for (int i = 0; i < count; i++)
                {
                    if (data[i].DataType != DATA_TYPE_PARSED)
                    {
                        //非解析量
                        list.Add(new OpcReadNode(data[i].Code));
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
                                list.Add(new OpcReadNode(tag));

                                flag.Add(m, index);
                                index++;
                            }
                        }
                        dict.Add(data[i].Id, flag);
                    }
                }
                #endregion

                OpcValue[] readResult = _client.ReadNodes(list.ToArray()).ToArray();

                foreach (var item in dict)
                {
                    long id = item.Key;
                    var firstValueIndex = item.Value.First().Value;
                    var monitoringData = data.Where(x => x.Id == id).First();
                    if (monitoringData.DataType != DATA_TYPE_PARSED)
                    {
                        //非解析量
                        OpcValue dv = readResult[firstValueIndex];
                        if (dv.Status.IsGood)
                        {
                            monitoringData.Time = dv.SourceTimestamp?.ToLocalTime();
                            monitoringData.Value = ConversionUtil.ConvertToDouble(dv.Value, dv.DataType);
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
                            OpcValue dv = readResult[globalIndex];
                            if (dv.Status.IsGood)
                            {
                                if (dv.SourceTimestamp.HasValue)
                                {
                                    var st = dv.SourceTimestamp.Value.ToLocalTime();
                                    if (monitoringData.Time.HasValue && st > monitoringData.Time.Value)
                                    {
                                        monitoringData.Time = st;
                                    }
                                    else if (!monitoringData.Time.HasValue)
                                    {
                                        monitoringData.Time = st;
                                    }
                                }
                                valueList[localIndex] = ConversionUtil.ConvertToDouble(dv.Value, dv.DataType);
                            }
                        }
                        monitoringData.ValueList = valueList;
                    }
                }
            }
            catch (System.Net.Sockets.SocketException ex)
            {
                //无法连接的网络
                if (ex.ErrorCode == 10051)
                {

                }
            }
            catch (Opc.UaFx.OpcException ex)
            {
                if (ex.ErrorCode == 2148335616 && number < 3)
                {
                    number++;
                    _client.Disconnect();
                    _client.Connect();
                    ReadData(data, number);
                }
            }
            catch (Exception ex)
            {
                //Channel销毁
                //if (ex.Message == "Channel disposed." && number < 3)
                //{
                //    number++;

                //    ReadData(data, number);
                //}
            }
        }

        public bool WriteData(string tag, bool data, short number = 0)
        {
            try
            {
                OpcStatus status = _client.WriteNode(tag, data);
                return status.IsGood;
            }
            catch (Opc.UaFx.OpcException ex)
            {
                if (ex.ErrorCode == 2148335616 && number < 3)
                {
                    number++;
                    _client.Disconnect();
                    _client.Connect();
                    WriteData(tag, data, number);
                }
            }
            return false;
        }


        public bool WriteData(string tag, float data, short number = 0)
        {
            try
            {
                OpcStatus status = _client.WriteNode(tag, data);
                return status.IsGood;
            }
            catch (Opc.UaFx.OpcException ex)
            {
                if (ex.ErrorCode == 2148335616 && number < 3)
                {
                    number++;
                    _client.Disconnect();
                    _client.Connect();
                    WriteData(tag, data, number);
                }
            }
            return false;
        }
    }
}
