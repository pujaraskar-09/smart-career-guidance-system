package com.smartcareer.backend.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartcareer.backend.entity.EmailVerificationToken;
import com.smartcareer.backend.entity.Student;

@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

    Optional<EmailVerificationToken> findTopByStudentOrderByCreatedAtDesc(Student student);

    void deleteAllByStudent(Student student);
}
