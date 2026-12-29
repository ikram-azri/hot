package com.book2me.model;

import java.util.Map;

public final class RoomModel extends ModelRecord {
    public String roomID, type;
    public Integer numGuest;
    public Boolean isAvailable;
    public RoomModel() { }
    public static RoomModel fromMap(Map<String,Object> row) {
        RoomModel m=new RoomModel(); m.remember(row); m.roomID=text(row,"roomID"); m.type=text(row,"type");
        m.numGuest=integer(row,"numGuest"); Object available=row.get("isAvailable");
        m.isAvailable=available instanceof Boolean b ? b : null; return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"roomID",roomID); put(r,"numGuest",numGuest); put(r,"type",type); put(r,"isAvailable",isAvailable); return r;
    }
}
