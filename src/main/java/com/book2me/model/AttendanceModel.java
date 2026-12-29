package com.book2me.model;

import java.util.Map;

public final class AttendanceModel extends ModelRecord {
    public String attendanceID, checkInTime, checkInOut, attendDate, attendStatus, absentReason, staffID, staffName, selfie;
    public AttendanceModel() { }
    public static AttendanceModel fromMap(Map<String,Object> row) {
        AttendanceModel m=new AttendanceModel(); m.remember(row); m.attendanceID=text(row,"attendanceID");
        m.checkInTime=text(row,"checkInTime"); m.checkInOut=text(row,"checkInOut"); m.attendDate=text(row,"attendDate");
        m.attendStatus=text(row,"attendStatus"); m.absentReason=text(row,"absentReason"); m.staffID=text(row,"staffID");
        m.staffName=text(row,"staffName"); m.selfie=text(row,"selfie"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"attendanceID",attendanceID); put(r,"checkInTime",checkInTime); put(r,"checkInOut",checkInOut);
        put(r,"attendDate",attendDate); put(r,"attendStatus",attendStatus); put(r,"absentReason",absentReason);
        put(r,"staffID",staffID); put(r,"staffName",staffName); put(r,"selfie",selfie); return r;
    }
}
