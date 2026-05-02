using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.JsEngine
{
    public interface IJsEngineManager : ISingletonDependency
    {
        /// <summary>
        /// 是否有函数
        /// </summary>
        /// <param name="functionName"></param>
        /// <returns></returns>
        bool HasFunction(string functionName);

        /// <summary>
        /// 执行
        /// </summary>
        /// <param name="code"></param>
        void Execute(string code);

        /// <summary>
        /// 调用方法
        /// </summary>
        /// <param name="functionName"></param>
        /// <param name="args"></param>
        /// <returns></returns>
        object CallFunction(string functionName, params object[] args);
    }
}
