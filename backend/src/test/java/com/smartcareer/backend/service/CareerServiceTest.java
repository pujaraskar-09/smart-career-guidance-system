package com.smartcareer.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import com.smartcareer.backend.dto.career.CareerDetailDto;
import com.smartcareer.backend.dto.career.CareerSummaryDto;
import com.smartcareer.backend.dto.career.SectorDomainDto;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.entity.CareerSkill;
import com.smartcareer.backend.entity.Skill;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.repository.CareerSkillRepository;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
public class CareerServiceTest {

    @Mock
    private CareerRepository careerRepository;

    @Mock
    private CareerSkillRepository careerSkillRepository;

    private CareerService careerService;

    private Career career1;
    private Career career2;
    private Career career3;
    private Skill skillJava;
    private Skill skillReact;
    private Skill skillAws;

    @BeforeEach
    void setUp() {
        careerService = new CareerService(careerRepository, careerSkillRepository);

        career1 = new Career();
        career1.setId(1L);
        career1.setName("Full Stack Developer");
        career1.setSector("Software Engineering & Development");
        career1.setDomain("Web Development");
        career1.setDescription("Build end-to-end web applications with modern frontend and backend frameworks.");
        career1.setRequiredSkills("React, Java, Spring Boot, SQL");
        career1.setWhatTheyDo("Develop user interfaces and microservices");
        career1.setCommonJobTitles("Full Stack Engineer, Web Developer");
        career1.setCertifications("AWS Certified Developer");
        career1.setSalaryRange("₹6,00,000 - ₹18,00,000");
        career1.setExperienceLevel("0 - 3 Years");
        career1.setLearningPathSummary("HTML/CSS -> React -> Java -> Docker");

        career2 = new Career();
        career2.setId(2L);
        career2.setName("Cloud DevOps Engineer");
        career2.setSector("Cloud Computing & DevOps");
        career2.setDomain("Cloud Infrastructure");
        career2.setDescription("Automate deployments and manage resilient multi-cloud architectures.");
        career2.setRequiredSkills("Docker, Kubernetes, AWS, Terraform, CI/CD");
        career2.setWhatTheyDo("Build CI/CD pipelines and manage cloud infra");
        career2.setCommonJobTitles("DevOps Engineer, Cloud Architect");
        career2.setCertifications("AWS Solutions Architect, CKA");
        career2.setSalaryRange("₹7,00,000 - ₹22,00,000");
        career2.setExperienceLevel("1 - 4 Years");
        career2.setLearningPathSummary("Linux -> Docker -> Kubernetes -> AWS");

        career3 = new Career();
        career3.setId(3L);
        career3.setName("Data Scientist");
        career3.setSector("Data Science & Artificial Intelligence");
        career3.setDomain("AI & Machine Learning");
        career3.setDescription("Build machine learning models and predictive analytics.");
        career3.setRequiredSkills("Python, PyTorch, SQL, Statistics");
        career3.setWhatTheyDo("Train neural networks and extract insights from big data");
        career3.setCommonJobTitles("ML Engineer, Data Scientist");
        career3.setCertifications("TensorFlow Developer");
        career3.setSalaryRange("₹8,00,000 - ₹24,00,000");
        career3.setExperienceLevel("0 - 3 Years");
        career3.setLearningPathSummary("Python -> Mathematics -> Machine Learning -> PyTorch");

        skillJava = new Skill("Java", "TECHNICAL", "LANGUAGE");
        skillJava.setId(101L);

        skillReact = new Skill("React", "TECHNICAL", "FRAMEWORK");
        skillReact.setId(102L);

        skillAws = new Skill("AWS", "TECHNICAL", "CLOUD");
        skillAws.setId(103L);
    }

    @Test
    void testGetAllCareers_ReturnsAllCareers() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(3L)).thenReturn(List.of());

        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, null);

        assertEquals(3, result.size());
        assertEquals("Full Stack Developer", result.get(0).getTitle());
    }

    @Test
    void testGetAllCareers_DeduplicatesCareersById() {
        // Simulating duplicate rows in repository query
        when(careerRepository.findAll()).thenReturn(List.of(career1, career1, career2));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of());

        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, null);

        assertEquals(2, result.size());
    }

    @Test
    void testGetAllCareers_SectorFilter_ExactAndCaseInsensitive() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of());

        // Test with lowercase and leading/trailing spaces
        List<CareerSummaryDto> result = careerService.getAllCareers("  cloud computing & devops  ", null, null);

        assertEquals(1, result.size());
        assertEquals("Cloud DevOps Engineer", result.get(0).getTitle());
    }

    @Test
    void testGetAllCareers_SectorALL_ReturnsAllCareers() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(3L)).thenReturn(List.of());

        List<CareerSummaryDto> result = careerService.getAllCareers("ALL", null, null);

        assertEquals(3, result.size());
    }

    @Test
    void testGetAllCareers_DomainFilter() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());

        List<CareerSummaryDto> result = careerService.getAllCareers(null, "Web Development", null);

        assertEquals(1, result.size());
        assertEquals("Full Stack Developer", result.get(0).getTitle());
    }

    @Test
    void testGetAllCareers_SearchByTitle_CaseInsensitiveWithWhitespace() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(3L)).thenReturn(List.of());

        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, "  dAtA ScIeNtIsT  ");

        assertEquals(1, result.size());
        assertEquals("Data Scientist", result.get(0).getTitle());
    }

    @Test
    void testGetAllCareers_SearchBySkillInRequiredSkills() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());

        // React is in career1's requiredSkills
        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, "react");

        assertEquals(1, result.size());
        assertEquals("Full Stack Developer", result.get(0).getTitle());
    }

    @Test
    void testGetAllCareers_SearchByLinkedCareerSkill() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        CareerSkill cs = new CareerSkill(career2, skillAws, "Intermediate", "HIGH");
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of(cs));

        // Search for "aws" which is linked to career2
        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, "AWS");

        assertFalse(result.isEmpty());
        assertTrue(result.stream().anyMatch(c -> c.getTitle().equals("Cloud DevOps Engineer")));
    }

    @Test
    void testGetAllCareers_CombinedSectorAndSearch() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());

        // Search for "Developer" in "Software Engineering & Development"
        List<CareerSummaryDto> result = careerService.getAllCareers("Software Engineering & Development", null, "Developer");

        assertEquals(1, result.size());
        assertEquals("Full Stack Developer", result.get(0).getTitle());

        // Search for "Developer" in "Cloud Computing & DevOps" (career1 does not match sector)
        List<CareerSummaryDto> emptyResult = careerService.getAllCareers("Cloud Computing & DevOps", null, "Full Stack");
        assertTrue(emptyResult.isEmpty());
    }

    @Test
    void testGetAllCareers_NoMatch_ReturnsEmptyList() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2, career3));

        List<CareerSummaryDto> result = careerService.getAllCareers(null, null, "NonExistentSpecializationXYZ");

        assertTrue(result.isEmpty());
    }

    @Test
    void testGetCareerDetail_FoundWithCategorizedSkills() {
        when(careerRepository.findById(1L)).thenReturn(Optional.of(career1));

        CareerSkill cs1 = new CareerSkill(career1, skillJava, "Advanced", "HIGH");
        CareerSkill cs2 = new CareerSkill(career1, skillReact, "Intermediate", "HIGH");
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of(cs1, cs2));

        CareerDetailDto detail = careerService.getCareerDetail(1L);

        assertNotNull(detail);
        assertEquals("Full Stack Developer", detail.getTitle());
        assertEquals(2, detail.getAllSkills().size());
        assertEquals(1, detail.getLanguages().size());
        assertEquals("Java", detail.getLanguages().get(0).getName());
        assertEquals(1, detail.getFrameworks().size());
        assertEquals("React", detail.getFrameworks().get(0).getName());
        assertEquals(2, detail.getCoreSkills().size());
    }

    @Test
    void testGetCareerDetail_NotFound_ReturnsNull() {
        when(careerRepository.findById(999L)).thenReturn(Optional.empty());

        CareerDetailDto detail = careerService.getCareerDetail(999L);

        assertNull(detail);
    }

    @Test
    void testGetSectorsAndDomains() {
        when(careerRepository.findAll()).thenReturn(List.of(career1, career2));
        when(careerSkillRepository.findByCareerId(1L)).thenReturn(List.of());
        when(careerSkillRepository.findByCareerId(2L)).thenReturn(List.of());

        List<SectorDomainDto> list = careerService.getSectorsAndDomains();

        assertNotNull(list);
        assertEquals(2, list.size());
    }
}
