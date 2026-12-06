package com.smartcareer.backend.dto.account;

import jakarta.validation.constraints.NotBlank;

public class OtpResendRequestDto {

    @NotBlank(message = "Purpose is required.")
    private String purpose;

    @NotBlank(message = "Destination is required.")
    private String destination;

    public OtpResendRequestDto() {
    }

    public OtpResendRequestDto(String purpose, String destination) {
        this.purpose = purpose;
        this.destination = destination;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public String getDestination() {
        return destination;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }
}
