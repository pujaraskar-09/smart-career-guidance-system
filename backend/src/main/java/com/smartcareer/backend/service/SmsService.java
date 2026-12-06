package com.smartcareer.backend.service;

public interface SmsService {

    /**
     * Sends an OTP verification SMS to the specified recipient phone number.
     *
     * @param toPhone recipient phone number with country code
     * @param otp 6-digit OTP code
     * @param purpose purpose of the OTP (e.g., CHANGE_PHONE)
     * @return true if delivery was executed or simulated in dev mode
     */
    boolean sendOtpSms(String toPhone, String otp, String purpose);

    /**
     * Checks if real external SMS delivery credentials are configured.
     */
    boolean isConfigured();
}
