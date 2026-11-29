package com.example.marriagehall.controller;

import com.example.marriagehall.dto.HallBookingDTO;
import com.example.marriagehall.service.MarriageHallService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * REST Controller exposing CRUD operations and analytical reporting endpoints
 * for the Marriage Hall Booking Management System.
 * Base URL: /api/v1/hall-bookings
 */
@RestController
@RequestMapping("/api/v1/hall-bookings")
@CrossOrigin(origins = "*")
public class MarriageHallController {

    private static final Logger log = LoggerFactory.getLogger(MarriageHallController.class);

    private final MarriageHallService hallService;

    public MarriageHallController(MarriageHallService hallService) {
        this.hallService = hallService;
    }

    /**
     * POST /api/v1/hall-bookings
     * Add a new marriage hall booking.
     * Status: 201 CREATED
     */
    @PostMapping
    public ResponseEntity<HallBookingDTO> createBooking(@Valid @RequestBody HallBookingDTO bookingDTO) {
        log.info("REST request to create booking: {}", bookingDTO);
        HallBookingDTO created = hallService.createBooking(bookingDTO);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * GET /api/v1/hall-bookings
     * Retrieve all marriage hall bookings.
     * Status: 200 OK
     */
    @GetMapping
    public ResponseEntity<List<HallBookingDTO>> getAllBookings() {
        log.info("REST request to get all bookings");
        List<HallBookingDTO> bookings = hallService.getAllBookings();
        return ResponseEntity.ok(bookings);
    }

    /**
     * GET /api/v1/hall-bookings/{id}
     * Retrieve a specific booking by its ID.
     * Status: 200 OK
     */
    @GetMapping("/{id}")
    public ResponseEntity<HallBookingDTO> getBookingById(@PathVariable("id") Integer id) {
        log.info("REST request to get booking by ID: {}", id);
        HallBookingDTO booking = hallService.getBookingById(id);
        return ResponseEntity.ok(booking);
    }

    /**
     * PUT /api/v1/hall-bookings/{id}
     * Update an existing booking by its ID.
     * Status: 200 OK
     */
    @PutMapping("/{id}")
    public ResponseEntity<HallBookingDTO> updateBooking(
            @PathVariable("id") Integer id,
            @Valid @RequestBody HallBookingDTO bookingDTO) {
        log.info("REST request to update booking ID: {}", id);
        HallBookingDTO updated = hallService.updateBooking(id, bookingDTO);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /api/v1/hall-bookings/{id}
     * Delete or cancel a booking by its ID.
     * Status: 204 NO CONTENT
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable("id") Integer id) {
        log.info("REST request to delete booking ID: {}", id);
        hallService.deleteBooking(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/v1/hall-bookings/reports/dates?start=YYYY-MM-DD&end=YYYY-MM-DD
     * Display bookings between selected dates.
     * Status: 200 OK
     */
    @GetMapping("/reports/dates")
    public ResponseEntity<List<HallBookingDTO>> getBookingsByDateRange(
            @RequestParam("start") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam("end") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        log.info("REST request for date report between {} and {}", start, end);
        List<HallBookingDTO> reports = hallService.getBookingsByDateRange(start, end);
        return ResponseEntity.ok(reports);
    }

    /**
     * GET /api/v1/hall-bookings/reports/capacity?minCapacity=100
     * Display halls/bookings matching or exceeding minimum capacity.
     * Status: 200 OK
     */
    @GetMapping("/reports/capacity")
    public ResponseEntity<List<HallBookingDTO>> getBookingsByMinCapacity(
            @RequestParam("minCapacity") Integer minCapacity) {
        log.info("REST request for capacity report with minCapacity: {}", minCapacity);
        List<HallBookingDTO> reports = hallService.getBookingsByMinCapacity(minCapacity);
        return ResponseEntity.ok(reports);
    }

    /**
     * GET /api/v1/hall-bookings/reports/status?status=CONFIRMED
     * Display bookings based on booking status.
     * Status: 200 OK
     */
    @GetMapping("/reports/status")
    public ResponseEntity<List<HallBookingDTO>> getBookingsByStatus(
            @RequestParam("status") String status) {
        log.info("REST request for status report with status: {}", status);
        List<HallBookingDTO> reports = hallService.getBookingsByStatus(status);
        return ResponseEntity.ok(reports);
    }

    /**
     * GET /api/v1/hall-bookings/search?keyword=query
     * Search bookings by customer name or hall name.
     * Status: 200 OK
     */
    @GetMapping("/search")
    public ResponseEntity<List<HallBookingDTO>> searchBookings(
            @RequestParam(value = "keyword", defaultValue = "") String keyword) {
        log.info("REST request to search bookings with keyword: '{}'", keyword);
        List<HallBookingDTO> results = hallService.searchBookings(keyword);
        return ResponseEntity.ok(results);
    }

    /**
     * GET /api/v1/hall-bookings/reports/summary
     * Get aggregate statistics for dashboard summary cards.
     * Status: 200 OK
     */
    @GetMapping("/reports/summary")
    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
        log.info("REST request for dashboard summary");
        Map<String, Object> summary = hallService.getDashboardSummary();
        return ResponseEntity.ok(summary);
    }
}
