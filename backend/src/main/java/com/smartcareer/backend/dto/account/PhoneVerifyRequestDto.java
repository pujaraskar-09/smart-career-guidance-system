package com.smartcareer.backend.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class PhoneVerifyRequestDto {

    @NotBlank(message = "New phone number is required.")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Please enter a valid phone number (7-15 digits with optional +).")
    private String newPhone;

    @NotBlank(message = "Verification code is required.")
    @Pattern(regexp = "^\\d{6}$", message = "Verification code must be exactly 6 digits.")
    private String otp;

    public PhoneVerifyRequestDto() {
    }

    public PhoneVerifyRequestDto(String newPhone, String otp) {
        this.newPhone = newPhone;
        this.otp = otp;
    }

    public String getNewPhone() {
        return newPhone;
    }

    public void setNewPhone(String newPhone) {
        this.newPhone = newPhone;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }
}
