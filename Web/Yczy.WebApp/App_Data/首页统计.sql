--1、统计各个区划设施数量
select 
	Id,
	DivisionCode as Code,
	DivisionName as Name, 
	(select count(1) from Biz_Facility where DivisionId = Biz_Division.Id and IsDeleted = 0 ) as Total
from Biz_Division where exists (
	select 1 from Biz_Facility where IsDeleted = 0 and DivisionId = Biz_Division.Id
) 
order by DivisionCode asc


--2、统计指定区划的各个设施类别数量
declare @DivisionId bigint
set @DivisionId = 118752899370192897
select 
	Id,
	CategoryCode,
	CategoryName,
	(select count(1) from Biz_Facility where IsDeleted = 0 and FacilityCategoryId = Biz_FacilityCategory.Id and  DivisionId = @DivisionId) as Total
from Biz_FacilityCategory 
where 
	IsDeleted = 0 
	and exists (
		select 1 from Biz_Facility where IsDeleted = 0 and FacilityCategoryId = Biz_FacilityCategory.Id and DivisionId = @DivisionId
	) 
order by CategoryCode asc


--3、统计各个设施类别数量
select 
	Id,
	CategoryCode,
	CategoryName,
	(select count(1) from Biz_Facility where FacilityCategoryId = Biz_FacilityCategory.Id and IsDeleted = 0) as Total
from Biz_FacilityCategory 
where IsDeleted = 0 and exists (
	select 1 from Biz_Facility where IsDeleted = 0 and FacilityCategoryId = Biz_FacilityCategory.Id
) 
order by CategoryCode asc

--4、统计指定设施类别的各个区划的设施数量
declare @FacilityCategoryId bigint
set @FacilityCategoryId = 114755560179634176

select 
	Id,
	DivisionCode,
	DivisionName,
	(select count(1) from Biz_Facility where DivisionId = Biz_Division.Id and IsDeleted = 0) as Total
from Biz_Division 
where exists (
	select 1 from Biz_Facility where IsDeleted = 0 and DivisionId = Biz_Division.Id  and FacilityCategoryId = @FacilityCategoryId
) 
order by DivisionCode asc







--select * from Biz_Facility where IsDeleted = 0 and DivisionId = 118752899370192897 

--select * from Biz_Division order by DivisionCode asc

--select * from Biz_FacilityCategory where HasQRCode = 1 order by CategoryCode asc