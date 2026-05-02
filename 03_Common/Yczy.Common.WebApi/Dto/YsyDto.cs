using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.WebApi
{
    public class YsyDto
    {
        public string code
        { get; set; }

        public string msg
        { get; set; }


        public YsyDataDto data
        { get; set; }

    }

    public class YsyDataDto
    {
        public string accessToken
        { get; set; }

        public long expireTime
        { get; set; }
    }
}
