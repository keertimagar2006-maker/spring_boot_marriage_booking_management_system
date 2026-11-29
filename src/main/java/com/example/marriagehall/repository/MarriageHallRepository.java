package com.example.marriagehall.repository;

import com.example.marriagehall.entity.MarriageHallBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Spring Data JPA Repository for MarriageHallBooking entity.
 * Provides standard CRUD and specialized derived query methods.
 */
@Repository
public interface MarriageHallRepository extends JpaRepository<MarriageHallBooking, Integer> {

    /**
     * Report query: Find bookings between selected dates (inclusive).
     *
     * @param start start date
     * @param end   end date
     * @return list of bookings within the date range
     */
    List<MarriageHallBooking> findByEventDateBetween(LocalDate start, LocalDate end);

    /**
     * Report query: Find halls matching or exceeding a minimum capacity.
     *
     * @param minCapacity minimum guest capacity
     * @return list of bookings with capacity >= minCapacity
     */
    List<MarriageHallBooking> findByHallCapacityGreaterThanEqual(Integer minCapacity);

    /**
     * Report query: Find bookings by status (case-insensitive).
     *
     * @param status booking status (PENDING, CONFIRMED, CANCELLED)
     * @return list of bookings matching the status
     */
    List<MarriageHallBooking> findByBookingStatusIgnoreCase(String status);

    /**
     * Conflict detection: Check if an active (non-cancelled) booking already exists
     * for the same hall on the same event date.
     *
     * @param hallName      name of the hall
     * @param eventDate     date of the event
     * @param excludedStatus status to exclude (typically "CANCELLED")
     * @return true if conflict exists, false otherwise
     */
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCase(
            String hallName, LocalDate eventDate, String excludedStatus);

    /**
     * Conflict detection on update: Check if another active booking exists for the
     * same hall on the same event date, excluding the current booking ID.
     *
     * @param hallName       name of the hall
     * @param eventDate      date of the event
     * @param excludedStatus status to exclude (typically "CANCELLED")
     * @param bookingId      ID of the booking being updated
     * @return true if another conflict exists, false otherwise
     */
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCaseAndBookingIdNot(
            String hallName, LocalDate eventDate, String excludedStatus, Integer bookingId);

    /**
     * Check if ANY booking exists for the same hall on the same date.
     */
    boolean existsByHallNameIgnoreCaseAndEventDate(String hallName, LocalDate eventDate);

    /**
     * Check if ANY other booking exists for the same hall on the same date excluding a booking ID.
     */
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingIdNot(String hallName, LocalDate eventDate, Integer bookingId);

    /**
     * Search bookings by customer name or hall name containing query text.
     */
    List<MarriageHallBooking> findByCustomerNameContainingIgnoreCaseOrHallNameContainingIgnoreCase(
            String customerName, String hallName);
}
