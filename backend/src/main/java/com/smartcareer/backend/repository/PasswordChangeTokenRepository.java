package com.smartcareer.backend.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartcareer.backend.entity.PasswordChangeToken;
import com.smartcareer.backend.entity.Student;

@Repository
public interface PasswordChangeTokenRepository extends JpaRepository<PasswordChangeToken, Long> {

    Optional<PasswordChangeToken> findByTokenHash(String tokenHash);

    Optional<PasswordChangeToken> findTopByStudentOrderByCreatedAtDesc(Student student);

    void deleteAllByStudent(Student student);
}
