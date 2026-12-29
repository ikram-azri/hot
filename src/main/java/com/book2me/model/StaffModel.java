package com.book2me.model;

import java.util.Map;

public final class StaffModel extends ModelRecord {
    public String staffID, staffName, staffPosition, userID;
    public StaffModel() { }
    public static StaffModel fromMap(Map<String,Object> row) {
        StaffModel m=new StaffModel(); m.remember(row); m.staffID=text(row,"staffID"); m.staffName=text(row,"staffName");
        m.staffPosition=text(row,"staffPosition"); m.userID=text(row,"userID"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"staffID",staffID); put(r,"staffName",staffName); put(r,"staffPosition",staffPosition); put(r,"userID",userID); return r;
    }
}
