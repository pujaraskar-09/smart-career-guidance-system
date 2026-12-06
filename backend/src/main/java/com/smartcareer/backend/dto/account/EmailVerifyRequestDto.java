package com.smartcareer.backend.dto.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class EmailVerifyRequestDto {

    @NotBlank(message = "New email address is required.")
    @Email(message = "Please enter a valid email address.")
    private String newEmail;

    @NotBlank(message = "Verification code is required.")
    @Pattern(regexp = "^\\d{6}$", message = "Verification code must be exactly 6 digits.")
    private String otp;

    public EmailVerifyRequestDto() {
    }

    public EmailVerifyRequestDto(String newEmail, String otp) {
        this.newEmail = newEmail;
        this.otp = otp;
    }

    public String getNewEmail() {
        return newEmail;
    }

    public void setNewEmail(String newEmail) {
        this.newEmail = newEmail;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }
}
