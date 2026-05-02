using Abp.AutoMapper;
using Abp.Modules;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 服务层模块
    /// </summary>
    [DependsOn(typeof(YczyCommonModelModule), typeof(AbpAutoMapperModule))]
    public class YczyCommonServiceModule : AbpModule
    {
        private const string CACHE_KEY = "MonitoringData:Id:*";

        /// <summary>
        /// 初始化前
        /// </summary>
        public override void PreInitialize()
        {
            Configuration.Auditing.IsEnabled = false;
        }

        /// <summary>
        /// 初始化
        /// </summary>
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());

            //We must declare mappings to be able to use AutoMapper
            Configuration.Modules.AbpAutoMapper().Configurators.Add(mapper =>
            {
                DtoMappings.Map(mapper);
            });

            InfluxDBManager.Instance.Init();
        }

        /// <summary>
        /// 初始化后
        /// </summary>
        public override void PostInitialize()
        {
            //清除此缓存是考虑到解析规则可能没定义好
            string[] keys = RedisHelper.Keys(CACHE_KEY);
            if (keys.Any())
            {
                RedisHelper.Del(keys);
            }
        }
    }
}
