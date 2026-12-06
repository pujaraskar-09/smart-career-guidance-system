package com.smartcareer.backend.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.smartcareer.backend.dto.career.CareerDetailDto;
import com.smartcareer.backend.dto.career.CareerSkillItemDto;
import com.smartcareer.backend.dto.career.CareerSummaryDto;
import com.smartcareer.backend.dto.career.SectorDomainDto;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;

@Service
public class CareerService {

    private final CareerRepository careerRepository;
    private final CareerSkillRepository careerSkillRepository;

    public CareerService(CareerRepository careerRepository, CareerSkillRepository careerSkillRepository) {
        this.careerRepository = careerRepository;
        this.careerSkillRepository = careerSkillRepository;
    }

    public List<CareerSummaryDto> getAllCareers(String sector, String domain, String search) {
        List<Career> all = careerRepository.findAll();

        // Ensure distinct by ID in case of duplicate database rows
        List<Career> distinct = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        for (Career c : all) {
            if (c != null && c.getId() != null && seenIds.add(c.getId())) {
                distinct.add(c);
            }
        }

        return distinct.stream()
            .filter(c -> sector == null || sector.trim().isEmpty() || "ALL".equalsIgnoreCase(sector.trim()) || (c.getSector() != null && c.getSector().equalsIgnoreCase(sector.trim())))
            .filter(c -> domain == null || domain.trim().isEmpty() || (c.getDomain() != null && c.getDomain().equalsIgnoreCase(domain.trim())))
            .filter(c -> {
                if (search == null || search.trim().isEmpty()) return true;
                String q = search.trim().toLowerCase();
                boolean matchesTitle = c.getTitle() != null && c.getTitle().toLowerCase().contains(q);
                boolean matchesDesc = c.getDescription() != null && c.getDescription().toLowerCase().contains(q);
                boolean matchesSector = c.getSector() != null && c.getSector().toLowerCase().contains(q);
                boolean matchesDomain = c.getDomain() != null && c.getDomain().toLowerCase().contains(q);
                boolean matchesReqSkills = c.getRequiredSkills() != null && c.getRequiredSkills().toLowerCase().contains(q);
                boolean matchesWhatTheyDo = c.getWhatTheyDo() != null && c.getWhatTheyDo().toLowerCase().contains(q);
                boolean matchesJobTitles = c.getCommonJobTitles() != null && c.getCommonJobTitles().toLowerCase().contains(q);
                boolean matchesCerts = c.getCertifications() != null && c.getCertifications().toLowerCase().contains(q);

                if (matchesTitle || matchesDesc || matchesSector || matchesDomain || matchesReqSkills || matchesWhatTheyDo || matchesJobTitles || matchesCerts) {
                    return true;
                }

                // Also match technologies/skills linked via career_skills
                List<CareerSkill> cSkills = careerSkillRepository.findByCareerId(c.getId());
                return cSkills.stream().anyMatch(cs -> cs.getSkill() != null && (
                    (cs.getSkill().getName() != null && cs.getSkill().getName().toLowerCase().contains(q)) ||
                    (cs.getSkill().getCategory() != null && cs.getSkill().getCategory().toLowerCase().contains(q)) ||
                    (cs.getSkill().getSkillType() != null && cs.getSkill().getSkillType().toLowerCase().contains(q))
                ));
            })
            .map(c -> {
                int skillCount = careerSkillRepository.findByCareerId(c.getId()).size();
                return new CareerSummaryDto(
                    c.getId(),
                    c.getTitle(),
                    c.getSector(),
                    c.getDomain(),
                    c.getDescription(),
                    c.getExperienceLevel(),
                    c.getSalaryRange(),
                    skillCount
                );
            })
            .collect(Collectors.toList());
    }

    public CareerDetailDto getCareerDetail(Long careerId) {
        Career career = careerRepository.findById(careerId).orElse(null);
        if (career == null) {
            return null;
        }

        List<CareerSkill> careerSkills = careerSkillRepository.findByCareerId(careerId);

        CareerDetailDto dto = new CareerDetailDto();
        dto.setId(career.getId());
        dto.setTitle(career.getTitle());
        dto.setDescription(career.getDescription());
        dto.setSector(career.getSector());
        dto.setDomain(career.getDomain());
        dto.setWhatTheyDo(career.getWhatTheyDo());
        dto.setCommonJobTitles(career.getCommonJobTitles());
        dto.setExperienceLevel(career.getExperienceLevel());
        dto.setCertifications(career.getCertifications());
        dto.setSalaryRange(career.getSalaryRange());
        dto.setLearningPathSummary(career.getLearningPathSummary());

        List<CareerSkillItemDto> allItems = new ArrayList<>();
        List<CareerSkillItemDto> coreItems = new ArrayList<>();
        List<CareerSkillItemDto> languages = new ArrayList<>();
        List<CareerSkillItemDto> frameworks = new ArrayList<>();
        List<CareerSkillItemDto> tools = new ArrayList<>();
        List<CareerSkillItemDto> databases = new ArrayList<>();
        List<CareerSkillItemDto> cloud = new ArrayList<>();
        List<CareerSkillItemDto> deployment = new ArrayList<>();

        for (CareerSkill cs : careerSkills) {
            if (cs.getSkill() == null) continue;
            String type = cs.getSkill().getSkillType() != null ? cs.getSkill().getSkillType().toUpperCase() : "SKILL";
            CareerSkillItemDto item = new CareerSkillItemDto(
                cs.getSkill().getId(),
                cs.getSkill().getName(),
                cs.getSkill().getCategory(),
                type,
                cs.getRequiredLevel() != null ? cs.getRequiredLevel() : "Intermediate",
                cs.getImportance() != null ? cs.getImportance() : "HIGH"
            );
            allItems.add(item);

            if ("HIGH".equalsIgnoreCase(cs.getImportance())) {
                coreItems.add(item);
            }

            switch (type) {
                case "LANGUAGE":
                    languages.add(item);
                    break;
                case "FRAMEWORK":
                    frameworks.add(item);
                    break;
                case "TOOL":
                    tools.add(item);
                    break;
                case "DATABASE":
                    databases.add(item);
                    break;
                case "CLOUD":
                case "PLATFORM":
                    cloud.add(item);
                    break;
                case "DEPLOYMENT":
                case "DEVOPS":
                    deployment.add(item);
                    break;
                default:
                    // default core
                    break;
            }
        }

        dto.setAllSkills(allItems);
        dto.setCoreSkills(coreItems);
        dto.setLanguages(languages);
        dto.setFrameworks(frameworks);
        dto.setTools(tools);
        dto.setDatabases(databases);
        dto.setCloudAndPlatforms(cloud);
        dto.setDeployment(deployment);

        return dto;
    }

    public List<SectorDomainDto> getSectorsAndDomains() {
        List<Career> all = careerRepository.findAll();
        Map<String, SectorDomainDto> map = new LinkedHashMap<>();

        for (Career c : all) {
            String sector = c.getSector() != null ? c.getSector() : "General IT";
            String domain = c.getDomain() != null ? c.getDomain() : "Software Engineering";
            String key = sector + "::" + domain;

            SectorDomainDto sectorDto = map.computeIfAbsent(key, k -> new SectorDomainDto(sector, domain));
            int skillCount = careerSkillRepository.findByCareerId(c.getId()).size();
            sectorDto.getCareers().add(new CareerSummaryDto(
                c.getId(),
                c.getTitle(),
                c.getSector(),
                c.getDomain(),
                c.getDescription(),
                c.getExperienceLevel(),
                c.getSalaryRange(),
                skillCount
            ));
        }

        return new ArrayList<>(map.values());
    }
}
