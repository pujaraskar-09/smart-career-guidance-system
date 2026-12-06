package com.smartcareer.backend.service.impl;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.smartcareer.backend.service.SmsService;

import jakarta.annotation.PostConstruct;

@Service
public class TwilioSmsService implements SmsService {

    private static final Logger logger = LoggerFactory.getLogger(TwilioSmsService.class);

    @Value("${app.sms.account-sid:}")
    private String accountSid;

    @Value("${app.sms.auth-token:}")
    private String authToken;

    @Value("${app.sms.from-number:}")
    private String fromNumber;

    private HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public TwilioSmsService() {
    }

    public TwilioSmsService(String accountSid, String authToken, String fromNumber) {
        this.accountSid = accountSid;
        this.authToken = authToken;
        this.fromNumber = fromNumber;
    }

    public void setAccountSid(String accountSid) {
        this.accountSid = accountSid;
    }

    public void setAuthToken(String authToken) {
        this.authToken = authToken;
    }

    public void setFromNumber(String fromNumber) {
        this.fromNumber = fromNumber;
    }

    public void setHttpClient(HttpClient httpClient) {
        this.httpClient = httpClient;
    }

    @PostConstruct
    public void logConfigurationStatus() {
        boolean sidPresent = accountSid != null && !accountSid.trim().isBlank();
        boolean tokenPresent = authToken != null && !authToken.trim().isBlank();
        boolean fromPresent = fromNumber != null && !fromNumber.trim().isBlank();
        logger.info("SMS provider configuration: Account SID: {}, Auth Token: {}, From Number: {}",
                sidPresent ? "present" : "missing",
                tokenPresent ? "present" : "missing",
                fromPresent ? "present" : "missing");
    }

    @Override
    public boolean isConfigured() {
        return accountSid != null && !accountSid.trim().isBlank()
                && authToken != null && !authToken.trim().isBlank()
                && fromNumber != null && !fromNumber.trim().isBlank();
    }

    public String normalizePhone(String rawPhone) {
        if (rawPhone == null || rawPhone.trim().isBlank()) {
            throw new IllegalArgumentException("Phone number is required.");
        }
        String cleaned = rawPhone.trim().replaceAll("[\\s\\-().]", "");
        if (cleaned.startsWith("+")) {
            String digitsOnly = cleaned.substring(1);
            if (!digitsOnly.matches("^\\d{7,15}$")) {
                throw new IllegalArgumentException("Invalid phone number format. Please provide a valid E.164 phone number.");
            }
            return cleaned;
        }

        // Handle Indian numbers with leading 0 (e.g. 09876543210 -> +919876543210)
        if (cleaned.length() == 11 && cleaned.startsWith("0") && cleaned.substring(1).matches("^[6-9]\\d{9}$")) {
            return "+91" + cleaned.substring(1);
        }

        // 10-digit Indian mobile number (starts with 6, 7, 8, 9)
        if (cleaned.length() == 10 && cleaned.matches("^[6-9]\\d{9}$")) {
            return "+91" + cleaned;
        }

        // General E.164 without leading plus (7 to 15 digits)
        if (cleaned.matches("^\\d{7,15}$")) {
            return "+" + cleaned;
        }

        throw new IllegalArgumentException("Invalid phone number format. Please provide a valid phone number.");
    }

    @Override
    public boolean sendOtpSms(String toPhone, String otp, String purpose) {
        if (!isConfigured()) {
            if (fromNumber == null || fromNumber.trim().isBlank()) {
                logger.warn("Password reset SMS requested but SMS from-number is missing.");
            } else {
                logger.warn("Password reset SMS requested but SMS provider credentials are not configured.");
            }
            throw new IllegalStateException("SMS provider configuration required");
        }

        try {
            String targetPhone = normalizePhone(toPhone);
            String messageText = "Smart Career Guidance System: Your password reset verification code is "
                    + otp + ". This code will expire in 5 minutes.";

            String formBody = "From=" + URLEncoder.encode(fromNumber.trim(), StandardCharsets.UTF_8)
                    + "&To=" + URLEncoder.encode(targetPhone, StandardCharsets.UTF_8)
                    + "&Body=" + URLEncoder.encode(messageText, StandardCharsets.UTF_8);

            String authHeader = "Basic " + Base64.getEncoder().encodeToString(
                    (accountSid.trim() + ":" + authToken.trim()).getBytes(StandardCharsets.UTF_8));

            String twilioUrl = "https://api.twilio.com/2010-04-01/Accounts/"
                    + accountSid.trim() + "/Messages.json";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(twilioUrl))
                    .timeout(Duration.ofSeconds(8))
                    .header("Authorization", authHeader)
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(formBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 201 || response.statusCode() == 200) {
                logger.info("Password reset OTP SMS dispatched successfully via Twilio.");
                return true;
            } else {
                logger.error("Twilio error response: status={}, body={}", response.statusCode(), response.body());
                throw new RuntimeException("We couldn't send the verification code right now. Please try again later.");
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Unexpected exception during Twilio SMS dispatch: {}", e.getMessage());
            throw new RuntimeException("We couldn't send the verification code right now. Please try again later.");
        }
    }
}
