using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Workstation.ServiceModel.Ua;

namespace Yczy.Ua
{
    public static class ConversionUtil
    {
        const string FLOAT_FORMAT = "0.######";

        /// <summary>
        /// long最大值
        /// </summary>
        const long LONG_MAX_VALUE = 9000000000000000;

        /// <summary>
        /// long最小值
        /// </summary>
        const long LONG_MIN_VALUE = -9000000000000000;

        /// <summary>
        /// ulong最大值
        /// </summary>
        const ulong ULONG_MAX_VALUE = 9000000000000000;

        /// <summary>
        /// double最大值
        /// </summary>
        private const double DOUBLE_MAX_VALUE = 9000000000000000d;

        /// <summary>
        /// double最小值
        /// </summary>
        private const double DOUBLE_MIN_VALUE = -9000000000000000d;

        public static double? ConvertToDouble(object val, VariantType vt)
        {
            double? result = null;
            if (vt == VariantType.Null || val == null)
            {
            }
            else if (vt == VariantType.Boolean
                || vt == VariantType.SByte
                || vt == VariantType.Byte
                || vt == VariantType.Int16
                || vt == VariantType.UInt16
                || vt == VariantType.Int32
                || vt == VariantType.UInt32)
            {
                result = Convert.ToDouble(val);
            }
            else if (vt == VariantType.Float)
            {
                double newVal = Convert.ToDouble(((decimal)val).ToString(FLOAT_FORMAT));
                if (newVal > DOUBLE_MIN_VALUE && newVal < DOUBLE_MAX_VALUE)
                {
                    result = newVal;
                }
            }
            else if (vt == VariantType.Int64)
            {
                long newVal = (long)val;
                if (newVal > LONG_MIN_VALUE && newVal < LONG_MAX_VALUE)
                {
                    result = Convert.ToDouble(newVal.ToString(FLOAT_FORMAT));
                }
            }
            else if (vt == VariantType.UInt64)
            {
                ulong newVal = (ulong)val;
                if (newVal < ULONG_MAX_VALUE)
                {
                    result = Convert.ToDouble(newVal);
                }
            }
            else if (vt == VariantType.Double)
            {
                double newVal = Convert.ToDouble(((double)val).ToString(FLOAT_FORMAT));
                if (newVal > DOUBLE_MIN_VALUE && newVal < DOUBLE_MAX_VALUE)
                {
                    result = newVal;
                }
            }
            else if (vt == VariantType.String)
            {
                if (double.TryParse(vt.ToString(), out double newVal))
                {
                    result = Convert.ToDouble(newVal.ToString(FLOAT_FORMAT));
                }
            }
            return result;
        }
    }
}
