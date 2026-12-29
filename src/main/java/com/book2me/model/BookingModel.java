package com.book2me.model;

import java.util.Map;

public final class BookingModel extends ModelRecord {
    public String bookID, bookDate, checkOutDate, checkInTime, checkOutTime, bookStatus, cancellationReason, bookType,
            custID, itemId, itemName, createdAt, displayStatus, customerName, customerEmail, customerPhone;
    public Double rate, totalPrice;
    public BookingModel() { }
    public static BookingModel fromMap(Map<String,Object> row) {
        BookingModel m=new BookingModel(); m.remember(row);
        m.bookID=text(row,"bookID"); m.bookDate=text(row,"bookDate"); m.checkOutDate=text(row,"checkOutDate");
        m.checkInTime=text(row,"checkInTime"); m.checkOutTime=text(row,"checkOutTime"); m.bookStatus=text(row,"bookStatus");
        m.cancellationReason=text(row,"cancellationReason"); m.bookType=text(row,"bookType"); m.custID=text(row,"custID");
        m.itemId=text(row,"itemId"); m.itemName=text(row,"itemName"); m.createdAt=text(row,"createdAt");
        m.displayStatus=text(row,"displayStatus"); m.customerName=text(row,"customerName");
        m.customerEmail=text(row,"customerEmail"); m.customerPhone=text(row,"customerPhone");
        m.rate=decimal(row,"rate"); m.totalPrice=decimal(row,"totalPrice"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"bookID",bookID); put(r,"bookDate",bookDate); put(r,"checkOutDate",checkOutDate);
        put(r,"checkInTime",checkInTime); put(r,"checkOutTime",checkOutTime); put(r,"bookStatus",bookStatus);
        put(r,"cancellationReason",cancellationReason); put(r,"bookType",bookType); put(r,"rate",rate); put(r,"totalPrice",totalPrice);
        put(r,"custID",custID); put(r,"itemId",itemId); put(r,"itemName",itemName); put(r,"createdAt",createdAt);
        put(r,"displayStatus",displayStatus); put(r,"customerName",customerName); put(r,"customerEmail",customerEmail);
        put(r,"customerPhone",customerPhone); return r;
    }
}
