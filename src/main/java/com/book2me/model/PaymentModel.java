package com.book2me.model;

import java.util.Map;

public final class PaymentModel extends ModelRecord {
    public String paymentID, bookID, paymentDate, paymentStatus, paymentMethod, cancellationDate, refundDate;
    public Double refundAmount, rate;
    public String bookType, itemName, bookDate;
    public PaymentModel() { }
    public static PaymentModel fromMap(Map<String,Object> row) {
        PaymentModel m=new PaymentModel(); m.remember(row);
        m.paymentID=text(row,"paymentID"); m.bookID=text(row,"bookID"); m.paymentDate=text(row,"paymentDate");
        m.paymentStatus=text(row,"paymentStatus"); m.paymentMethod=text(row,"paymentMethod");
        m.cancellationDate=text(row,"cancellationDate"); m.refundDate=text(row,"refundDate");
        m.refundAmount=decimal(row,"refundAmount"); m.rate=decimal(row,"rate"); m.bookType=text(row,"bookType");
        m.itemName=text(row,"itemName"); m.bookDate=text(row,"bookDate"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"paymentID",paymentID); put(r,"bookID",bookID); put(r,"paymentDate",paymentDate);
        put(r,"paymentStatus",paymentStatus); put(r,"paymentMethod",paymentMethod); put(r,"cancellationDate",cancellationDate);
        put(r,"refundDate",refundDate); put(r,"refundAmount",refundAmount); put(r,"bookType",bookType); put(r,"itemName",itemName);
        put(r,"rate",rate); put(r,"bookDate",bookDate); return r;
    }
}
