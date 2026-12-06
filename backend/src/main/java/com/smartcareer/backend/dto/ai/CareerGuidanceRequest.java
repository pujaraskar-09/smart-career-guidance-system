package com.smartcareer.backend.dto.ai;

public class CareerGuidanceRequest {
    private Long targetCareerId;

    public CareerGuidanceRequest() {}

    public Long getTargetCareerId() {
        return targetCareerId;
    }

    public void setTargetCareerId(Long targetCareerId) {
        this.targetCareerId = targetCareerId;
    }
}
