package com.book2me.da.customer;

import com.book2me.JsonStore;
import com.book2me.model.HallModel;
import com.book2me.model.RoomModel;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

public final class CustomerAvailabilityDA {
    private final JsonStore store;

    public CustomerAvailabilityDA(JsonStore store) {
        this.store = store;
    }

    public Map<String, Object> allAssets() {
        List<Map<String, Object>> rooms = new ArrayList<>(), halls = new ArrayList<>();
        for (Map<String, Object> room : store.all("rooms")) rooms.add(RoomModel.fromMap(room).toMap());
        for (Map<String, Object> hall : store.all("halls")) halls.add(HallModel.fromMap(hall).toMap());
        return JsonStore.map("rooms", rooms, "halls", halls);
    }

    public List<Map<String, Object>> search(String type, String start, String end) {
        boolean room = "room".equals(type);
        String checkOut = blank(end) ? BookingDateRules.defaultEnd(start, room) : end;
        Set<String> unavailableIds = new HashSet<>();
        for (Map<String, Object> booking : store.all("bookings")) {
            if (!Objects.equals(booking.get("bookType"), type)
                    || "cancelled".equals(booking.get("bookStatus"))) {
                continue;
            }
            String bookedStart = text(booking, "bookDate");
            String bookedEnd = text(booking, "checkOutDate");
            if (blank(bookedEnd)) bookedEnd = BookingDateRules.defaultEnd(bookedStart, room);
            if (BookingDateRules.overlaps(type, start, checkOut, bookedStart, bookedEnd)) {
                unavailableIds.add(text(booking, "itemId"));
            }
        }

        String collection = room ? "rooms" : "halls";
        String idKey = room ? "roomID" : "hallID";
        List<Map<String, Object>> available = new ArrayList<>();
        for (Map<String, Object> item : store.all(collection)) {
            Map<String, Object> result = new LinkedHashMap<>(item);
            result.put("isAvailable", !unavailableIds.contains(text(item, idKey)));
            available.add(room ? RoomModel.fromMap(result).toMap() : HallModel.fromMap(result).toMap());
        }
        return available;
    }

    private static String text(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value == null ? null : String.valueOf(value);
    }

    private static boolean blank(String value) {
        return value == null || value.isEmpty();
    }
}
