package com.book2me.model;

import java.util.Map;

public final class FeedbackModel extends ModelRecord {
    public String feedbackID, custID, custName, feedbackDate, feedbackReview, bookID;
    public FeedbackModel() { }
    public static FeedbackModel fromMap(Map<String,Object> row) {
        FeedbackModel m=new FeedbackModel(); m.remember(row); m.feedbackID=text(row,"feedbackID"); m.custID=text(row,"custID");
        m.custName=text(row,"custName"); m.feedbackDate=text(row,"feedbackDate"); m.feedbackReview=text(row,"feedbackReview");
        m.bookID=text(row,"bookID"); return m;
    }
    @Override public Map<String,Object> toMap() {
        Map<String,Object> r=row(); put(r,"feedbackID",feedbackID); put(r,"custID",custID); put(r,"custName",custName);
        put(r,"feedbackDate",feedbackDate); put(r,"feedbackReview",feedbackReview); put(r,"bookID",bookID); return r;
    }
}
