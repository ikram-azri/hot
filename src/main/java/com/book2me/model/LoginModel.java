package com.book2me.model;

import java.util.Map;

public final class LoginModel extends ModelRecord {
    public String userID, userName, userPassword, userRole;
    public LoginModel() { }
    public static LoginModel fromMap(Map<String,Object> row) {
        LoginModel m=new LoginModel(); m.remember(row); m.userID=text(row,"userID"); m.userName=text(row,"userName");
        m.userPassword=text(row,"userPassword"); m.userRole=text(row,"userRole"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"userID",userID); put(r,"userName",userName); put(r,"userPassword",userPassword); put(r,"userRole",userRole); return r;
    }
}
