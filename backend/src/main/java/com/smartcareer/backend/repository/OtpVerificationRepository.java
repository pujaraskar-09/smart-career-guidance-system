package com.smartcareer.backend.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.smartcareer.backend.entity.OtpVerification;
import com.smartcareer.backend.entity.Student;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByStudentAndPurposeOrderByCreatedAtDesc(
            Student student, String purpose);

    Optional<OtpVerification> findTopByStudentAndPurposeAndDestinationOrderByCreatedAtDesc(
            Student student, String purpose, String destination);

    List<OtpVerification> findByStudentAndPurposeAndVerifiedFalse(
            Student student, String purpose);

    @Query("SELECT COUNT(o) FROM OtpVerification o WHERE o.student = :student AND o.createdAt >= :since")
    long countRecentRequestsByStudent(@Param("student") Student student, @Param("since") Instant since);

    Optional<OtpVerification> findTopByPurposeAndDestinationOrderByCreatedAtDesc(
            String purpose, String destination);

    Optional<OtpVerification> findTopByDestinationAndPurposeOrderByCreatedAtDesc(
            String destination, String purpose);

    Optional<OtpVerification> findTopByDestinationAndPurposeInOrderByCreatedAtDesc(
            String destination, List<String> purposes);

    List<OtpVerification> findByPurposeAndDestinationAndVerifiedFalse(
            String purpose, String destination);

    List<OtpVerification> findByDestinationAndPurposeAndVerifiedFalse(
            String destination, String purpose);

    List<OtpVerification> findByDestinationAndPurposeInAndVerifiedFalse(
            String destination, List<String> purposes);

    List<OtpVerification> findByDestinationAndPurpose(
            String destination, String purpose);

    List<OtpVerification> findByDestinationAndPurposeIn(
            String destination, List<String> purposes);

    Optional<OtpVerification> findTopByDestinationInAndPurposeInOrderByCreatedAtDesc(
            List<String> destinations, List<String> purposes);

    List<OtpVerification> findByDestinationInAndPurposeInAndVerifiedFalse(
            List<String> destinations, List<String> purposes);

    List<OtpVerification> findByDestinationInAndPurposeIn(
            List<String> destinations, List<String> purposes);

    List<OtpVerification> findByStudentAndPurpose(
            Student student, String purpose);

    @Query("SELECT COUNT(o) FROM OtpVerification o WHERE o.destination = :destination AND o.createdAt >= :since")
    long countRecentRequestsByDestination(@Param("destination") String destination, @Param("since") Instant since);
}
