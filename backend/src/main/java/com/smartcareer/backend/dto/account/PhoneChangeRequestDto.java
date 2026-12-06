package com.smartcareer.backend.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class PhoneChangeRequestDto {

    @NotBlank(message = "New phone number is required.")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Please enter a valid phone number (7-15 digits with optional +).")
    private String newPhone;

    public PhoneChangeRequestDto() {
    }

    public PhoneChangeRequestDto(String newPhone) {
        this.newPhone = newPhone;
    }

    public String getNewPhone() {
        return newPhone;
    }

    public void setNewPhone(String newPhone) {
        this.newPhone = newPhone;
    }
}
