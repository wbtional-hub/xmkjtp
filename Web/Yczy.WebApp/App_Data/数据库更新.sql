--InfluxDB新增字段StructureId
/*
update Biz_BasicSensorParameter
set Biz_BasicSensorParameter.StructureId=Biz_BasicMonitoringPoint.Id
from Biz_BasicSensorParameter 
inner join Biz_BasicMonitoringPoint 
	on Biz_BasicSensorParameter.StationId=Biz_BasicMonitoringPoint.StationId 
		and Biz_BasicSensorParameter.StructureNo=Biz_BasicMonitoringPoint.Code
*/

--报警通知
ALTER TABLE Biz_AlarmNotice
ADD StructureId bigint NULL

ALTER TABLE Biz_AlarmNotice
ADD IsConfirmed bit NULL

ALTER TABLE Biz_AlarmNotice
ADD ConfirmedTime datetime NULL

ALTER TABLE Biz_AlarmNotice
ADD ConfirmedUserId bigint NULL

--位号表
ALTER TABLE Biz_BasicSensorParameter
ADD GroupName nvarchar(200) NULL

ALTER TABLE Biz_BasicSensorParameter
ADD TagName nvarchar(200) NULL

ALTER TABLE Biz_BasicSensorParameter
ADD GroupSerialNumber int NULL

ALTER TABLE Biz_BasicSensorParameter
ADD IsHot bit NULL

--监测点（构筑物）
ALTER TABLE Biz_BasicMonitoringPoint
ADD IsEnabled int NULL

ALTER TABLE Biz_BasicMonitoringPoint
ADD IsTop int NULL

update Biz_BasicMonitoringPoint set IsEnabled = 1,IsTop=1

--报警规则
ALTER TABLE Biz_AlarmRule
ADD NotificationIntervalMinutes int NULL


--构造构筑物数据，表Biz_BasicMonitoringPoint
insert into Biz_BasicMonitoringPoint
select (ROW_NUMBER() over (order by StationId ASC,Code ASC)+486) as Id, t.* from ( 
	select distinct
		Biz_BasicSensorParameter.StationId,
		Biz_BasicStructureType.Name+SUBSTRING(Biz_BasicSensorParameter.StructureNo,4,2) as Name,
		RTRIM(LTRIM(Biz_BasicStructureType.Code))+RTRIM(LTRIM(Biz_BasicSensorParameter.StructureNo)) AS Code,
		'构筑物' as TypeName,
		null as Point,
		'-1' as HdId,
		null as IsHlq,
		null as TypeName2,
		1 AS IsEnabled,
		1 AS IsTop
	from [Biz_BasicSensorParameter] 
		INNER JOIN Biz_BasicStructureType ON [Biz_BasicSensorParameter].StructureTypeId = Biz_BasicStructureType.Id
	where  Biz_BasicSensorParameter.[MonitoringPointId] is null 
) t 

--更新Biz_BasicSensorParameter表的MonitoringPointId
update  sp set sp.MonitoringPointId = mp.Id
from Biz_BasicSensorParameter sp
	inner join Biz_BasicStructureType st
		on sp.StructureTypeId = st.Id
	inner join Biz_BasicMonitoringPoint mp
		on mp.StationId = sp.StationId and mp.Code = (st.Code+sp.StructureNo)
	where sp.MonitoringPointId is null





