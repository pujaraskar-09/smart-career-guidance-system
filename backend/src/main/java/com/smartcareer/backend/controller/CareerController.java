package com.smartcareer.backend.controller;

import java.util.List;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.dto.career.CareerDetailDto;
import com.smartcareer.backend.dto.career.CareerSummaryDto;
import com.smartcareer.backend.dto.career.SectorDomainDto;
import com.smartcareer.backend.entity.Career;
import com.smartcareer.backend.repository.CareerRepository;
import com.smartcareer.backend.service.CareerService;

@RestController
@RequestMapping("/api/careers")
public class CareerController {

    private final CareerRepository repository;
    private final CareerService careerService;

    public CareerController(CareerRepository repository, CareerService careerService) {
        this.repository = repository;
        this.careerService = careerService;
    }

    @GetMapping
    public List<CareerSummaryDto> getAllCareers(
            @RequestParam(required = false) String sector,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) String search) {
        return careerService.getAllCareers(sector, domain, search);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCareerById(@PathVariable Long id) {
        CareerDetailDto detail = careerService.getCareerDetail(id);
        if (detail == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Career not found with ID: " + id));
        }
        return ResponseEntity.ok(detail);
    }

    @GetMapping("/sectors")
    public List<SectorDomainDto> getSectorsAndDomains() {
        return careerService.getSectorsAndDomains();
    }

    @PostMapping
    public Career addCareer(@RequestBody Career career) {
        return repository.save(career);
    }
}
