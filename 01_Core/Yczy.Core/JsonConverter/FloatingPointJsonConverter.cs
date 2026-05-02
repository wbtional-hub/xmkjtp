using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;

namespace Yczy.Core
{
    /// <summary>
    /// 浮点数序列化
    /// </summary>
    public class FloatingPointJsonConverter : JsonConverter
    {
        const char ZERO_CHAR = '0';
        const char POINT_CHAR = '.';
        const string POINT_STRING = ".";
        public override bool CanRead
        {
            get { return false; }
        }
        public override object ReadJson(JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
        {
            throw new NotImplementedException();
        }
        public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
        {
            string val = value.ToString();
            val = Process(val);
            writer.WriteRawValue(val);
        }
        /// <summary>
        /// 处理，移除小数位的尾数(.)0
        /// </summary>
        /// <param name="val"></param>
        /// <returns></returns>
        private string Process(string val)
        {
            if (val.Contains(POINT_STRING))
            {
                val = val.TrimEnd(ZERO_CHAR).TrimEnd(POINT_CHAR);
            }
            return val;
        }
        private readonly Type floatType = typeof(float);
        private readonly Type doubleType = typeof(double);
        private readonly Type decimalType = typeof(decimal);
        private readonly Type nullableFloatType = typeof(Nullable<float>);
        private readonly Type nullableDoubleType = typeof(Nullable<double>);
        private readonly Type nullableDecimalType = typeof(Nullable<decimal>);
        /// <summary>
        /// 判断是否可以转换
        /// </summary>
        /// <param name="objectType"></param>
        /// <returns></returns>
        public override bool CanConvert(Type objectType)
        {
            if (objectType == floatType || objectType == doubleType || objectType == decimalType ||
                objectType == nullableFloatType || objectType == nullableDoubleType || objectType == nullableDecimalType)
            {
                return true;
            }
            return false;
        }
    }
}
