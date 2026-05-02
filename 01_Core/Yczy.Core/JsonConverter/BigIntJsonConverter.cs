using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 长整型Json转换器
    /// </summary>
    public class BigIntJsonConverter : JsonConverter<long>
    {
        public override long ReadJson(JsonReader reader, Type objectType, long existingValue, bool hasExistingValue, JsonSerializer serializer)
        {
            if (reader.ValueType == typeof(string))
            {
                var flag = long.TryParse(reader.Value.ToString(), out long val);
                return flag ? val : 0;
            }
            else if (reader.ValueType == objectType)
            {
                return Convert.ToInt64(reader.Value);
            }
            return 0;
        }

        public override void WriteJson(JsonWriter writer, long value, JsonSerializer serializer)
        {
            writer.WriteValue(value.ToString());
        }
    }

    /// <summary>
    /// 可空长整型Json转换器
    /// </summary>
    public class NullableBigIntJsonConverter : JsonConverter<Nullable<long>>
    {
        public override Nullable<long> ReadJson(JsonReader reader, Type objectType, Nullable<long> existingValue, bool hasExistingValue, JsonSerializer serializer)
        {
            if (reader.Value == null)
            {
                return null;
            }
            if (reader.ValueType == typeof(string))
            {
                var flag = long.TryParse(reader.Value.ToString(), out long val);
                if (flag)
                {
                    return val;
                }
                return null;
            }
            else if (reader.ValueType == typeof(long))
            {
                return Convert.ToInt64(reader.Value);
            }
            return null;
        }

        public override void WriteJson(JsonWriter writer, Nullable<long> value, JsonSerializer serializer)
        {
            if (value.HasValue)
            {
                writer.WriteValue(value.ToString());
            }
            else
            {
                writer.WriteNull();
            }
        }
    }
}
