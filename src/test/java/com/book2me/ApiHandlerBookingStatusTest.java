package com.book2me;

import com.book2me.controller.ApiHandler;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.Collections;
import java.util.Map;
import org.junit.jupiter.api.Test;

final class ApiHandlerBookingStatusTest {
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 4);

    @Test
    void distinguishesTimeoutFromCustomerCancellation() {
        Map<String, Object> timedOut = JsonStore.map(
                "bookStatus", "cancelled", "cancellationReason", "timeout");
        Map<String, Object> cancelled = JsonStore.map(
                "bookStatus", "cancelled", "cancellationReason", "customer");

        assertEquals("timed_out", ApiHandler.bookingDisplayStatus(timedOut, Collections.emptyList(), TODAY));
        assertEquals("cancelled_unpaid", ApiHandler.bookingDisplayStatus(cancelled, Collections.emptyList(), TODAY));
    }

    @Test
    void derivesRefundOutcomeFromPaymentStatus() {
        Map<String, Object> cancelled = JsonStore.map(
                "bookStatus", "cancelled", "cancellationReason", "customer");

        assertEquals("cancelled_refunded",
                ApiHandler.bookingDisplayStatus(cancelled, Collections.singletonList("refunded"), TODAY));
        assertEquals("cancelled_no_refund",
                ApiHandler.bookingDisplayStatus(cancelled, Collections.singletonList("forfeited"), TODAY));
    }

    @Test
    void marksLegacyCancellationReasonAsUnknownInsteadOfGuessing() {
        Map<String, Object> legacy = JsonStore.map("bookStatus", "cancelled");

        assertEquals("cancelled_legacy",
                ApiHandler.bookingDisplayStatus(legacy, Collections.emptyList(), TODAY));
    }

    @Test
    void completedAndUpcomingConfirmedBookingsHaveDistinctStatuses() {
        Map<String, Object> past = JsonStore.map(
                "bookStatus", "verified", "checkOutDate", "2026-12-03");
        Map<String, Object> upcoming = JsonStore.map(
                "bookStatus", "verified", "checkOutDate", "2026-12-05");

        assertEquals("completed", ApiHandler.bookingDisplayStatus(past, Collections.emptyList(), TODAY));
        assertEquals("confirmed", ApiHandler.bookingDisplayStatus(upcoming, Collections.emptyList(), TODAY));
    }
}
