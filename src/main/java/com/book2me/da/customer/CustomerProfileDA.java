package com.book2me.da.customer;

import com.book2me.JsonStore;
import com.book2me.model.CustomerModel;
import java.util.Map;
import java.util.Objects;

public final class CustomerProfileDA {
    private final JsonStore store;

    public CustomerProfileDA(JsonStore store) {
        this.store = store;
    }

    public ProfileUpdate update(String customerId, String name, String phone, String email) {
        Map<String, Object> customer = store.find("customers", "custID", customerId);
        if (customer == null) return new ProfileUpdate(ProfileUpdate.Status.NOT_FOUND, null);

        if (!blank(email) && !email.equalsIgnoreCase(text(customer, "custEmail"))) {
            for (Map<String, Object> other : store.all("customers")) {
                if (!Objects.equals(other.get("custID"), customerId)
                        && email.equalsIgnoreCase(text(other, "custEmail"))) {
                    return new ProfileUpdate(ProfileUpdate.Status.EMAIL_TAKEN, null);
                }
            }
            customer.put("custEmail", email);
            for (Map<String, Object> login : store.all("logins")) {
                if (Objects.equals(login.get("userID"), customer.get("userID"))) {
                    login.put("userName", email);
                    store.save("logins", login, "userID");
                }
            }
        }
        customer.put("custName", name);
        customer.put("custPhone", phone);
        store.save("customers", customer, "custID");
        return new ProfileUpdate(ProfileUpdate.Status.UPDATED, CustomerModel.fromMap(customer));
    }

    private static String text(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value == null ? null : String.valueOf(value);
    }

    private static boolean blank(String value) {
        return value == null || value.isEmpty();
    }

    public static final class ProfileUpdate {
        public enum Status {
            UPDATED,
            NOT_FOUND,
            EMAIL_TAKEN
        }

        private final Status status;
        private final CustomerModel customer;

        private ProfileUpdate(Status status, CustomerModel customer) {
            this.status = status;
            this.customer = customer;
        }

        public Status status() {
            return status;
        }

        public CustomerModel customer() {
            return customer;
        }
    }
}
