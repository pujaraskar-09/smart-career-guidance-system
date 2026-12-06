package com.smartcareer.backend.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.smartcareer.backend.entity.StudentCertification;

@Repository
public interface StudentCertificationRepository extends JpaRepository<StudentCertification, Long> {
    List<StudentCertification> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    Optional<StudentCertification> findByIdAndStudentId(Long id, Long studentId);
}
