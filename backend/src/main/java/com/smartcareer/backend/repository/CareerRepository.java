package com.smartcareer.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartcareer.backend.entity.Career;

public interface CareerRepository
        extends JpaRepository<Career, Long> {

    Optional<Career> findByNameIgnoreCase(String name);

    List<Career> findBySectorIgnoreCase(String sector);

    List<Career> findByDomainIgnoreCase(String domain);
}