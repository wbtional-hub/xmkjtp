using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 统计报警处理
    /// </summary>
    public class AlarmProcessStatisticsDto
    {
        public long Id
        { get; set; }

        public string Name
        { get; set; }

        public string CompanyName
        { get; set; }

        public int LevelOneNumber
        { get; set; }

        public int LevelTwoNumber
        { get; set; }

        public int LevelThreeNumber
        { get; set; }

        public int LevelOneCompletedNumber
        { get; set; }

        public int LevelTwoCompletedNumber
        { get; set; }

        public int LevelThreeCompletedNumber
        { get; set; }

        public double LevelOneCompletedRate
        {
            get
            {
                if (LevelOneNumber == 0)
                {
                    return 0d;
                }
                double val = ((double)LevelOneCompletedNumber / (double)LevelOneNumber) * 100d;
                return Math.Round(val, 2);
            }
        }

        public double LevelTwoCompletedRate
        {
            get
            {
                if (LevelTwoNumber == 0)
                {
                    return 0d;
                }
                double val = ((double)LevelTwoCompletedNumber / (double)LevelTwoNumber) * 100d;
                return Math.Round(val, 2);
            }
        }

        public double LevelThreeCompletedRate
        {
            get
            {
                if (LevelThreeNumber == 0)
                {
                    return 0d;
                }
                double val = ((double)LevelThreeCompletedNumber / (double)LevelThreeNumber) * 100d;
                return Math.Round(val, 2);
            }
        }
    }
}
