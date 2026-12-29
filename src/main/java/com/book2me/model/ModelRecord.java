package com.book2me.model;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/** Shared helpers for mutable models mapped to the project's map-based store. */
public abstract class ModelRecord {
    protected final Set<String> presentKeys = new LinkedHashSet<>();

    protected final void remember(Map<String, Object> source) {
        if (source != null) presentKeys.addAll(source.keySet());
    }

    protected final void put(Map<String, Object> target, String key, Object value) {
        if (presentKeys.contains(key) || value != null) target.put(key, value);
    }

    protected static String text(Map<String, Object> source, String key) {
        Object value = source.get(key);
        return value == null ? null : String.valueOf(value);
    }

    protected static Integer integer(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (value == null) return null;
        if (value instanceof Number number) return number.intValue();
        try { return Integer.valueOf(String.valueOf(value)); }
        catch (NumberFormatException ignored) { return null; }
    }

    protected static Double decimal(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (value == null) return null;
        if (value instanceof Number number) return number.doubleValue();
        try { return Double.valueOf(String.valueOf(value)); }
        catch (NumberFormatException ignored) { return null; }
    }

    protected static LinkedHashMap<String, Object> row() { return new LinkedHashMap<>(); }
    public abstract Map<String, Object> toMap();
}
