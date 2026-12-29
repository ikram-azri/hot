package com.book2me.da.customer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class BookingDateRulesTest {
    @Test
    void roomCheckoutBoundaryDoesNotOverlapNextStay() {
        assertFalse(BookingDateRules.overlaps(
                "room", "2026-07-01", "2026-07-02", "2026-07-02", "2026-07-03"));
    }

    @Test
    void sameDayHallBookingsOverlap() {
        assertTrue(BookingDateRules.overlaps(
                "hall", "2026-07-01", "2026-07-01", "2026-07-01", "2026-07-01"));
    }

    @Test
    void defaultEndUsesOneNightForRoomsAndSameDayForHalls() {
        assertEquals("2026-07-02", BookingDateRules.defaultEnd("2026-07-01", true));
        assertEquals("2026-07-01", BookingDateRules.defaultEnd("2026-07-01", false));
    }
}
