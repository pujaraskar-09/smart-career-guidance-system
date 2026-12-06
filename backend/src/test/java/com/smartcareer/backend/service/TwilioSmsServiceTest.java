
package com.smartcareer.backend.service;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.smartcareer.backend.service.impl.TwilioSmsService;

class TwilioSmsServiceTest {

    private TwilioSmsService smsService;

    @BeforeEach
    void setUp() {
        smsService = new TwilioSmsService(
                "AC00000000000000000000000000000000",
                "dummy_test_token",
                "+12025550143"
        );
    }

    // =========================================================================
    // 1. PHONE NORMALIZATION TESTS
    // =========================================================================

    @Test
    void testNormalize10DigitIndianNumber() {
        assertEquals("+919876543210", smsService.normalizePhone("9876543210"));
    }

    @Test
    void testNormalizeWithLeadingZero() {
        assertEquals("+919876543210", smsService.normalizePhone("09876543210"));
    }

    @Test
    void testNormalizeAlreadyE164IndianNumber() {
        assertEquals("+919876543210", smsService.normalizePhone("+919876543210"));
    }

    @Test
    void testNormalizeUsNumber() {
        assertEquals("+14155552671", smsService.normalizePhone("+14155552671"));
    }

    @Test
    void testNormalizeSpacesAndDashes() {
        assertEquals("+919876543210", smsService.normalizePhone("98765-43210"));
        assertEquals("+919876543210", smsService.normalizePhone("98765 43210"));
        assertEquals("+919876543210", smsService.normalizePhone("(98765) 43210"));
    }

    @Test
    void testNormalizeRejectsInvalidOrShortNumbers() {
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone(null));
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone(""));
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone("   "));
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone("123"));
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone("abc"));
        assertThrows(IllegalArgumentException.class, () -> smsService.normalizePhone("+123"));
    }

    // =========================================================================
    // 2. IS_CONFIGURED TESTS
    // =========================================================================

    @Test
    void testIsConfiguredAllPresent() {
        assertTrue(smsService.isConfigured());
    }

    @Test
    void testIsConfiguredMissingSid() {
        smsService.setAccountSid(null);
        assertFalse(smsService.isConfigured());
        smsService.setAccountSid("");
        assertFalse(smsService.isConfigured());
        smsService.setAccountSid("   ");
        assertFalse(smsService.isConfigured());
    }

    @Test
    void testIsConfiguredMissingAuthToken() {
        smsService.setAuthToken(null);
        assertFalse(smsService.isConfigured());
        smsService.setAuthToken("");
        assertFalse(smsService.isConfigured());
        smsService.setAuthToken("   ");
        assertFalse(smsService.isConfigured());
    }

    @Test
    void testIsConfiguredMissingFromNumber() {
        smsService.setFromNumber(null);
        assertFalse(smsService.isConfigured());
        smsService.setFromNumber("");
        assertFalse(smsService.isConfigured());
        smsService.setFromNumber("   ");
        assertFalse(smsService.isConfigured());
    }

    @Test
    void testIsConfiguredAllEmptyOrWhitespace() {
        TwilioSmsService emptyService = new TwilioSmsService("", "", "");
        assertFalse(emptyService.isConfigured());

        TwilioSmsService whitespaceService = new TwilioSmsService("  ", "  ", "  ");
        assertFalse(whitespaceService.isConfigured());
    }

    // =========================================================================
    // 3. TWILIO ERROR HANDLING & DISPATCH TESTS
    // =========================================================================

    @Test
    void testSendOtpSmsThrowsWhenUnconfigured() {
        TwilioSmsService unconfigured = new TwilioSmsService();
        IllegalStateException ex = assertThrows(IllegalStateException.class, () ->
                unconfigured.sendOtpSms("9876543210", "123456", "PASSWORD_RESET"));
        assertTrue(ex.getMessage().contains("SMS provider configuration required"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void testTwilioErrorResponseThrowsSafeException() throws Exception {
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(401);
        when(mockResponse.body()).thenReturn("{\"code\": 20003, \"message\": \"Authentication Error\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        smsService.setHttpClient(mockClient);

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                smsService.sendOtpSms("9876543210", "123456", "PASSWORD_RESET"));

        assertEquals("We couldn't send the verification code right now. Please try again later.", ex.getMessage());
        assertFalse(ex.getMessage().contains("AC00000000000000000000000000000000"));
        assertFalse(ex.getMessage().contains("dummy_test_token"));
        assertFalse(ex.getMessage().contains("123456"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void testTwilioSuccessResponseReturnsTrue() throws Exception {
        HttpClient mockClient = mock(HttpClient.class);
        HttpResponse<String> mockResponse = mock(HttpResponse.class);
        when(mockResponse.statusCode()).thenReturn(201);
        when(mockResponse.body()).thenReturn("{\"status\": \"queued\", \"sid\": \"SMxxxxxxxx\"}");

        when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        smsService.setHttpClient(mockClient);

        boolean result = smsService.sendOtpSms("9876543210", "123456", "PASSWORD_RESET");
        assertTrue(result);
    }
}
