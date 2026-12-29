package com.book2me.model;

import java.util.Map;

public final class InvoiceModel extends ModelRecord {
    public String invoiceID, bookID, invoiceDate, description, paymentMethod;
    public InvoiceModel() { }
    public static InvoiceModel fromMap(Map<String,Object> row) {
        InvoiceModel m=new InvoiceModel(); m.remember(row); m.invoiceID=text(row,"invoiceID"); m.bookID=text(row,"bookID");
        m.invoiceDate=text(row,"invoiceDate"); m.description=text(row,"description"); m.paymentMethod=text(row,"paymentMethod"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"invoiceID",invoiceID); put(r,"bookID",bookID); put(r,"invoiceDate",invoiceDate);
        put(r,"description",description); put(r,"paymentMethod",paymentMethod); return r;
    }
}
