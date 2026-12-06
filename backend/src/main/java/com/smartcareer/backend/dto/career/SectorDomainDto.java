package com.smartcareer.backend.dto.career;

import java.util.ArrayList;
import java.util.List;

public class SectorDomainDto {
    private String sector;
    private String domain;
    private int careerCount;
    private List<CareerSummaryDto> careers = new ArrayList<>();

    public SectorDomainDto() {
    }

    public SectorDomainDto(String sector, String domain) {
        this.sector = sector;
        this.domain = domain;
    }

    public String getSector() {
        return sector;
    }

    public void setSector(String sector) {
        this.sector = sector;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public int getCareerCount() {
        return careers != null ? careers.size() : 0;
    }

    public List<CareerSummaryDto> getCareers() {
        return careers;
    }

    public void setCareers(List<CareerSummaryDto> careers) {
        this.careers = careers;
    }
}
