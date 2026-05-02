using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    internal static class DtoMappings
    {
        public static void Map(IMapperConfigurationExpression mapper)
        {
            //I specified mapping for AssignedPersonId since NHibernate does not fill Task.AssignedPersonId
            //If you will just use EF, then you can remove ForMember definition.
            //mapper.CreateMap<Task, TaskDto>().ForMember(t => t.AssignedPersonId, opts => opts.MapFrom(d => d.AssignedPerson.Id));

            //mapper.CreateMap<Facility, FacilityListDto>()
            //    .ForMember(m => m.Id, n => n.MapFrom(s => s.Id))
            //    .ForMember(m => m.FacilityCategoryId, n => n.MapFrom(s => s.FacilityCategoryId))
            //    .ForMember(m => m.FacilityCategory, n => n.MapFrom(s => s.FacilityCategory))
            //    .ForMember(m => m.GeognameId, n => n.MapFrom(s => s.GeognameId))
            //    .ForMember(m => m.Name, n => n.MapFrom(s => s.Name))
            //    .ForMember(m => m.Code, n => n.MapFrom(s => s.Code))
            //    .ForMember(m => m.ColourInfo, n => n.MapFrom(s => s.ColourInfo))
            //    .ForMember(m => m.Material, n => n.MapFrom(s => s.Material))
            //    .ForMember(m => m.SizeInfo, n => n.MapFrom(s => s.SizeInfo))
            //    .ForMember(m => m.SetUpTime, n => n.MapFrom(s => s.SetUpTime))
            //    .ForMember(m => m.ConstructionUnit, n => n.MapFrom(s => s.ConstructionUnit))
            //    .ForMember(m => m.LastModificationTime, n => n.MapFrom(s => s.LastModificationTime))
            //    .ForMember(m => m.LastModifierUserId, n => n.MapFrom(s => s.LastModifierUserId))
            //    .ForMember(m => m.CreationTime, n => n.MapFrom(s => s.CreationTime))
            //    .ForMember(m => m.CreatorUserId, n => n.MapFrom(s => s.CreatorUserId))
            //    .ForMember(m => m.Attachment, n => n.MapFrom(s => s.Attachment.FirstOrDefault()));
        }
    }
}
