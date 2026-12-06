package com.smartcareer.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;

public class ForgotPasswordRequestDto {

    @NotBlank(message = "Email or phone number is required.")
    private String identifier;

    private String channel;

    public ForgotPasswordRequestDto() {
    }

    public ForgotPasswordRequestDto(String identifier) {
        this.identifier = identifier;
    }

    public ForgotPasswordRequestDto(String identifier, String channel) {
        this.identifier = identifier;
        this.channel = channel;
    }

    public String getIdentifier() {
        return identifier;
    }

    public void setIdentifier(String identifier) {
        this.identifier = identifier;
    }

    public String getChannel() {
        return channel;
    }

    public void setChannel(String channel) {
        this.channel = channel;
    }
}
