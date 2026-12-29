package com.book2me.da.customer;

import com.book2me.JsonStore;
import com.book2me.model.FeedbackModel;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public final class CustomerFeedbackDA {
    private final JsonStore store;

    public CustomerFeedbackDA(JsonStore store) {
        this.store = store;
    }

    public List<FeedbackModel> newestFirst() {
        List<FeedbackModel> feedback = new java.util.ArrayList<>();
        for (Map<String, Object> row : store.all("feedbacks")) feedback.add(FeedbackModel.fromMap(row));
        java.util.Collections.reverse(feedback);
        return feedback;
    }

    public FeedbackSubmission submit(String bookingId, String review, String guestName, String customerId,
            String feedbackDate) {
        String normalizedId = bookingId.trim().toUpperCase(Locale.ROOT);
        Map<String, Object> booking = null;
        for (Map<String, Object> candidate : store.all("bookings")) {
            if (text(candidate, "bookID").equalsIgnoreCase(normalizedId)) {
                booking = candidate;
                break;
            }
        }
        if (booking == null) {
            return new FeedbackSubmission(FeedbackSubmission.Status.BOOKING_NOT_FOUND, normalizedId, null);
        }
        for (Map<String, Object> existing : store.all("feedbacks")) {
            if (text(existing, "bookID").equalsIgnoreCase(normalizedId)) {
                return new FeedbackSubmission(FeedbackSubmission.Status.ALREADY_REVIEWED, normalizedId, null);
            }
        }
        Map<String, Object> customer = store.find("customers", "custID", text(booking, "custID"));
        String storedName = first(guestName, customer == null ? "Verified Guest" : text(customer, "custName"));
        Map<String, Object> feedback = JsonStore.map(
                "feedbackID", JsonStore.nextId("F", store.all("feedbacks")),
                "custID", first(text(booking, "custID"), first(customerId, "GUEST")),
                "custName", storedName,
                "feedbackDate", feedbackDate,
                "feedbackReview", review,
                "bookID", normalizedId);
        store.add("feedbacks", feedback, "feedbackID");
        return new FeedbackSubmission(FeedbackSubmission.Status.CREATED, normalizedId, FeedbackModel.fromMap(feedback));
    }

    private static String text(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value == null ? null : String.valueOf(value);
    }

    private static String first(String value, String fallback) {
        return value == null || value.isEmpty() ? fallback : value;
    }

    public static final class FeedbackSubmission {
        public enum Status {
            CREATED,
            BOOKING_NOT_FOUND,
            ALREADY_REVIEWED
        }

        private final Status status;
        private final String bookingId;
        private final FeedbackModel feedback;

        private FeedbackSubmission(Status status, String bookingId, FeedbackModel feedback) {
            this.status = status;
            this.bookingId = bookingId;
            this.feedback = feedback;
        }

        public Status status() {
            return status;
        }

        public String bookingId() {
            return bookingId;
        }

        public FeedbackModel feedback() {
            return feedback;
        }
    }
}
