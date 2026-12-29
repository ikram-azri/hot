package com.book2me.model;

import java.util.Map;

public final class HallModel extends ModelRecord {
    public String hallID, name;
    public Integer capacity;
    public Boolean isAvailable;
    public HallModel() { }
    public static HallModel fromMap(Map<String,Object> row) {
        HallModel m=new HallModel(); m.remember(row); m.hallID=text(row,"hallID"); m.name=text(row,"name");
        m.capacity=integer(row,"capacity"); Object available=row.get("isAvailable"); m.isAvailable=available instanceof Boolean b ? b : null; return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"hallID",hallID); put(r,"capacity",capacity); put(r,"name",name); put(r,"isAvailable",isAvailable); return r;
    }
}
