using Abp.AutoMapper;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 变化的多媒体
    /// </summary>
    [AutoMapFrom(typeof(Multimedia))]
    public class ChangingMultimediaDto
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int SerialNumber
        { get; set; }


        private ChangingState _changingState = ChangingState.Normal;

        /// <summary>
        /// 变化的状态
        /// </summary>
        [IgnoreMap]
        public ChangingState ChangingState
        {
            get { return _changingState; }
            set { _changingState = value; }
        }
    }
}
