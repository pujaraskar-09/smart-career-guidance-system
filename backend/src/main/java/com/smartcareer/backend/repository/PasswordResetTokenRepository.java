package com.smartcareer.backend.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartcareer.backend.entity.PasswordResetToken;
import com.smartcareer.backend.entity.Student;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    Optional<PasswordResetToken> findTopByStudentOrderByCreatedAtDesc(Student student);

    void deleteAllByStudent(Student student);
}
