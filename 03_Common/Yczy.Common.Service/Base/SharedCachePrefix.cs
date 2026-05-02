using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 共用缓存前缀
    /// </summary>
    public class SharedCachePrefix
    {
        const string RULE = "rule_";

        const string CONSTANT_VALUE_RULE = "cvrule_";

        const string SENSOR = "sensor_";

        const string PHONE = "phone_";

        const string WECHAT = "wechat_";

        public static string Rule
        {
            get { return RULE; }
        }

        public static string ConstantValueRule
        {
            get { return CONSTANT_VALUE_RULE; }
        }

        public static string Sensor
        {
            get { return SENSOR; }
        }

        public static string Phone
        {
            get { return PHONE; }
        }

        public static string WeChat
        {
            get { return WECHAT; }
        }
    }
}
