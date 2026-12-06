package com.smartcareer.backend.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.smartcareer.backend.entity.StudentProject;

@Repository
public interface StudentProjectRepository extends JpaRepository<StudentProject, Long> {
    List<StudentProject> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    Optional<StudentProject> findByIdAndStudentId(Long id, Long studentId);
}
