package com.smartcareer.backend.dto.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class EmailChangeRequestDto {

    @NotBlank(message = "New email address is required.")
    @Email(message = "Please enter a valid email address.")
    private String newEmail;

    public EmailChangeRequestDto() {
    }

    public EmailChangeRequestDto(String newEmail) {
        this.newEmail = newEmail;
    }

    public String getNewEmail() {
        return newEmail;
    }

    public void setNewEmail(String newEmail) {
        this.newEmail = newEmail;
    }
}
