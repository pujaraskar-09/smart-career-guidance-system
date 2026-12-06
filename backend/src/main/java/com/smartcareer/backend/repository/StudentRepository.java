package com.smartcareer.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.smartcareer.backend.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByEmail(String email);

    Optional<Student> findByPhone(String phone);

    Optional<Student> findByNameIgnoreCase(String name);

    Optional<Student> findByUsernameIgnoreCase(String username);

    @Query("SELECT s FROM Student s WHERE " +
           "s.phone = :phone OR " +
           "s.phone = :raw10 OR " +
           "s.phone = concat('+91 ', :raw10) OR " +
           "s.phone = concat('+91', :raw10) OR " +
           "s.phone = concat('91', :raw10)")
    Optional<Student> findByPhoneAnyFormat(@Param("phone") String phone, @Param("raw10") String raw10);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    boolean existsByUsernameIgnoreCase(String username);
}