package com.book2me.model;

import java.util.Map;

public final class CustomerModel extends ModelRecord {
    public String custID, custName, custPhone, custEmail, userID;
    public CustomerModel() { }
    public static CustomerModel fromMap(Map<String, Object> row) {
        CustomerModel m = new CustomerModel(); m.remember(row);
        m.custID=text(row,"custID"); m.custName=text(row,"custName"); m.custPhone=text(row,"custPhone");
        m.custEmail=text(row,"custEmail"); m.userID=text(row,"userID"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"custID",custID); put(r,"custName",custName); put(r,"custPhone",custPhone); put(r,"custEmail",custEmail); put(r,"userID",userID); return r;
    }
}
