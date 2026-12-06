package com.smartcareer.backend.dto;

import jakarta.validation.constraints.NotBlank;

public class PhoneAuthRequest {

    @NotBlank(message = "Phone number is required")
    private String phone;

    public PhoneAuthRequest() {
    }

    public PhoneAuthRequest(String phone) {
        this.phone = phone;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}
