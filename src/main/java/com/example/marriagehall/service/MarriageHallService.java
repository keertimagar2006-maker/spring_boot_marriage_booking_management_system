package com.example.marriagehall.service;

import com.example.marriagehall.dto.HallBookingDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Service interface defining the business logic operations for Marriage Hall Bookings.
 */
public interface MarriageHallService {

    /**
     * Creates a new hall booking after validating business rules and conflicts.
     *
     * @param bookingDTO data transfer object containing booking details
     * @return created booking with generated ID
     */
    HallBookingDTO createBooking(HallBookingDTO bookingDTO);

    /**
     * Retrieves all bookings from the database.
     *
     * @return list of all booking DTOs
     */
    List<HallBookingDTO> getAllBookings();

    /**
     * Retrieves a single booking by its unique ID.
     *
     * @param id booking ID
     * @return matching booking DTO
     */
    HallBookingDTO getBookingById(Integer id);

    /**
     * Updates an existing booking after checking for conflicts (excluding self).
     *
     * @param id         booking ID to update
     * @param bookingDTO updated booking details
     * @return updated booking DTO
     */
    HallBookingDTO updateBooking(Integer id, HallBookingDTO bookingDTO);

    /**
     * Deletes a booking by ID.
     *
     * @param id booking ID to delete
     */
    void deleteBooking(Integer id);

    /**
     * Report: Retrieves bookings within a specified date range.
     *
     * @param start start date (inclusive)
     * @param end   end date (inclusive)
     * @return list of bookings within date range
     */
    List<HallBookingDTO> getBookingsByDateRange(LocalDate start, LocalDate end);

    /**
     * Report: Retrieves bookings matching or exceeding a minimum capacity.
     *
     * @param minCapacity minimum guest capacity
     * @return list of bookings
     */
    List<HallBookingDTO> getBookingsByMinCapacity(Integer minCapacity);

    /**
     * Report: Retrieves bookings by status (CONFIRMED, PENDING, CANCELLED).
     *
     * @param status booking status
     * @return list of bookings matching status
     */
    List<HallBookingDTO> getBookingsByStatus(String status);

    /**
     * Search bookings by customer name or hall name keyword.
     *
     * @param keyword search term
     * @return list of matching bookings
     */
    List<HallBookingDTO> searchBookings(String keyword);

    /**
     * Computes dashboard statistics: total, confirmed, pending, cancelled, and total revenue.
     *
     * @return map of summary metric names to values
     */
    Map<String, Object> getDashboardSummary();
}
