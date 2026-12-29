package com.book2me;

import com.book2me.controller.ApiHandler;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Arrays;
import java.util.Collections;
import org.junit.jupiter.api.Test;

final class ApiHandlerIdGenerationTest {
    @Test
    void generatesIdAfterHighestExistingSequenceEvenWhenThereIsAGap() {
        assertEquals("B004", ApiHandler.next("B", Arrays.asList(
                JsonStore.map("bookID", "B001"),
                JsonStore.map("bookID", "B003"))));
    }

    @Test
    void startsSequenceAtOneWhenNoIdsExist() {
        assertEquals("B001", ApiHandler.next("B", Collections.emptyList()));
    }
}
