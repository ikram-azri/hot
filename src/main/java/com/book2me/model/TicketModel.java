package com.book2me.model;

import java.util.Map;

public final class TicketModel extends ModelRecord {
    public String ticketID, custID, guestName, guestEmail, subject, message, status, createdAt;
    public TicketModel() { }
    public static TicketModel fromMap(Map<String,Object> row) {
        TicketModel m=new TicketModel(); m.remember(row); m.ticketID=text(row,"ticketID"); m.custID=text(row,"custID");
        m.guestName=text(row,"guestName"); m.guestEmail=text(row,"guestEmail"); m.subject=text(row,"subject");
        m.message=text(row,"message"); m.status=text(row,"status"); m.createdAt=text(row,"createdAt"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"ticketID",ticketID); put(r,"custID",custID); put(r,"guestName",guestName);
        put(r,"guestEmail",guestEmail); put(r,"subject",subject); put(r,"message",message); put(r,"status",status); put(r,"createdAt",createdAt); return r;
    }
}
