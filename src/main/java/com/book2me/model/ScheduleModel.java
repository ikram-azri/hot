package com.book2me.model;

import java.util.Map;

public final class ScheduleModel extends ModelRecord {
    public String scheduleID, shiftTime, shiftType, staffID, staffName, date, startShift, endShift;
    public Double totalHours;
    public ScheduleModel() { }
    public static ScheduleModel fromMap(Map<String,Object> row) {
        ScheduleModel m=new ScheduleModel(); m.remember(row); m.scheduleID=text(row,"scheduleID"); m.shiftTime=text(row,"shiftTime");
        m.shiftType=text(row,"shiftType"); m.staffID=text(row,"staffID"); m.staffName=text(row,"staffName"); m.date=text(row,"date");
        m.startShift=text(row,"startShift"); m.endShift=text(row,"endShift"); m.totalHours=decimal(row,"totalHours"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"scheduleID",scheduleID); put(r,"shiftTime",shiftTime); put(r,"shiftType",shiftType);
        put(r,"staffID",staffID); put(r,"staffName",staffName); put(r,"date",date); put(r,"startShift",startShift);
        put(r,"endShift",endShift); put(r,"totalHours",totalHours); return r;
    }
}
