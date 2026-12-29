package com.book2me.model;

import java.util.Map;

public final class LeaveModel extends ModelRecord {
    public String leaveID, leaveDuration, leaveType, leaveStatus, leaveReason, leaveDate, leaveStart, leaveEnd, staffID, staffName, attachment;
    public LeaveModel() { }
    public static LeaveModel fromMap(Map<String,Object> row) {
        LeaveModel m=new LeaveModel(); m.remember(row); m.leaveID=text(row,"leaveID"); m.leaveDuration=text(row,"leaveDuration");
        m.leaveType=text(row,"leaveType"); m.leaveStatus=text(row,"leaveStatus"); m.leaveReason=text(row,"leaveReason");
        m.leaveDate=text(row,"leaveDate"); m.leaveStart=text(row,"leaveStart"); m.leaveEnd=text(row,"leaveEnd");
        m.staffID=text(row,"staffID"); m.staffName=text(row,"staffName"); m.attachment=text(row,"attachment"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"leaveID",leaveID); put(r,"leaveDuration",leaveDuration); put(r,"leaveType",leaveType);
        put(r,"leaveStatus",leaveStatus); put(r,"leaveReason",leaveReason); put(r,"leaveDate",leaveDate); put(r,"leaveStart",leaveStart);
        put(r,"leaveEnd",leaveEnd); put(r,"staffID",staffID); put(r,"staffName",staffName); put(r,"attachment",attachment); return r;
    }
}
