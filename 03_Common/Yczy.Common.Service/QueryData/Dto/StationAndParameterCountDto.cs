using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class StationAndParameterCountDto
    {
        public long Id
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }


        public string NickName
        {
            get { return string.Format("{0}({1})", Name, Code); }
        }

        public string TypeName
        {
            get
            {
                if (Code.StartsWith("10"))
                {
                    return "原水公司";
                }
                else if (Code.StartsWith("20"))
                {
                    return "制水公司";
                }
                else if (Code.StartsWith("30"))
                {
                    return "售水公司";
                }
                else
                {
                    return "其他";
                }
            }
        }


        public int? Count
        { get; set; }
    }
}
