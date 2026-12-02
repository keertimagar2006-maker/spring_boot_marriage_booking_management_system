package com.example.marriagehall.service.impl;

import com.example.marriagehall.dto.HallBookingDTO;
import com.example.marriagehall.entity.MarriageHallBooking;
import com.example.marriagehall.exception.BookingConflictException;
import com.example.marriagehall.exception.ResourceNotFoundException;
import com.example.marriagehall.repository.MarriageHallRepository;
import com.example.marriagehall.service.MarriageHallService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Implementation of MarriageHallService handling business logic, validation,
 * double-booking conflict prevention, and entity-DTO mappings.
 */
@Service
@Transactional
public class MarriageHallServiceImpl implements MarriageHallService {

    private static final Logger log = LoggerFactory.getLogger(MarriageHallServiceImpl.class);
    private static final String CANCELLED_STATUS = "CANCELLED";
    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "CONFIRMED", "CANCELLED");

    private final MarriageHallRepository repository;

    public MarriageHallServiceImpl(MarriageHallRepository repository) {
        this.repository = repository;
    }

    @Override
    public HallBookingDTO createBooking(HallBookingDTO dto) {
        log.info("Creating new hall booking for customer: {}, hall: {}, date: {}",
                dto.getCustomerName(), dto.getHallName(), dto.getEventDate());

        // Validate basic business constraints
        validateBusinessRules(dto);

        // Conflict check: Check double-booking unless creating a CANCELLED status directly
        if (!CANCELLED_STATUS.equalsIgnoreCase(dto.getBookingStatus())) {
            boolean conflict = repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCase(
                    dto.getHallName().trim(), dto.getEventDate(), CANCELLED_STATUS);

            if (conflict) {
                log.warn("Double booking prevented: Hall '{}' is already booked on {}",
                        dto.getHallName(), dto.getEventDate());
                throw new BookingConflictException(String.format(
                        "Hall '%s' is already booked on date %s. Please select a different date or hall.",
                        dto.getHallName(), dto.getEventDate()
                ));
            }
        }

        MarriageHallBooking entity = toEntity(dto);
        // Ensure ID is null for insertion
        entity.setBookingId(null);
        MarriageHallBooking saved = repository.save(entity);

        log.info("Successfully created booking with ID: {}", saved.getBookingId());
        return toDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getAllBookings() {
        log.debug("Retrieving all hall bookings");
        return repository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public HallBookingDTO getBookingById(Integer id) {
        log.debug("Retrieving booking with ID: {}", id);
        MarriageHallBooking booking = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marriage Hall Booking", "ID", id));
        return toDTO(booking);
    }

    @Override
    public HallBookingDTO updateBooking(Integer id, HallBookingDTO dto) {
        log.info("Updating hall booking ID: {}", id);

        MarriageHallBooking existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marriage Hall Booking", "ID", id));

        // Validate business rules
        validateBusinessRules(dto);

        // Conflict check: exclude current booking ID
        if (!CANCELLED_STATUS.equalsIgnoreCase(dto.getBookingStatus())) {
            boolean conflict = repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCaseAndBookingIdNot(
                    dto.getHallName().trim(), dto.getEventDate(), CANCELLED_STATUS, id);

            if (conflict) {
                log.warn("Double booking conflict during update: Hall '{}' on {} already booked by another record",
                        dto.getHallName(), dto.getEventDate());
                throw new BookingConflictException(String.format(
                        "Cannot update booking: Hall '%s' is already reserved on date %s by another customer.",
                        dto.getHallName(), dto.getEventDate()
                ));
            }
        }

        // Apply updates
        existing.setCustomerName(dto.getCustomerName().trim());
        existing.setHallName(dto.getHallName().trim());
        existing.setEventDate(dto.getEventDate());
        existing.setHallCapacity(dto.getHallCapacity());
        existing.setRentAmount(dto.getRentAmount());
        existing.setBookingStatus(dto.getBookingStatus().toUpperCase());

        MarriageHallBooking updated = repository.save(existing);
        log.info("Successfully updated booking ID: {}", updated.getBookingId());
        return toDTO(updated);
    }

    @Override
    public void deleteBooking(Integer id) {
        log.info("Deleting hall booking ID: {}", id);
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Marriage Hall Booking", "ID", id);
        }
        repository.deleteById(id);
        log.info("Successfully deleted booking ID: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByDateRange(LocalDate start, LocalDate end) {
        log.debug("Filtering bookings between {} and {}", start, end);
        if (start != null && end != null && start.isAfter(end)) {
            throw new IllegalArgumentException("Start date cannot be after end date.");
        }
        return repository.findByEventDateBetween(start, end)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByMinCapacity(Integer minCapacity) {
        log.debug("Filtering bookings with minimum capacity: {}", minCapacity);
        if (minCapacity == null || minCapacity < 0) {
            throw new IllegalArgumentException("Minimum capacity must be non-negative.");
        }
        return repository.findByHallCapacityGreaterThanEqual(minCapacity)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByStatus(String status) {
        log.debug("Filtering bookings by status: {}", status);
        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException("Status parameter cannot be empty.");
        }
        return repository.findByBookingStatusIgnoreCase(status.trim())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> searchBookings(String keyword) {
        log.debug("Searching bookings with keyword: {}", keyword);
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllBookings();
        }
        String cleanKeyword = keyword.trim();
        return repository.findByCustomerNameContainingIgnoreCaseOrHallNameContainingIgnoreCase(cleanKeyword, cleanKeyword)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardSummary() {
        log.debug("Computing dashboard summary metrics");
        List<MarriageHallBooking> all = repository.findAll();

        long totalBookings = all.size();
        long confirmedBookings = all.stream()
                .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getBookingStatus()))
                .count();
        long pendingBookings = all.stream()
                .filter(b -> "PENDING".equalsIgnoreCase(b.getBookingStatus()))
                .count();
        long cancelledBookings = all.stream()
                .filter(b -> "CANCELLED".equalsIgnoreCase(b.getBookingStatus()))
                .count();

        BigDecimal totalRevenue = all.stream()
                .filter(b -> !"CANCELLED".equalsIgnoreCase(b.getBookingStatus()))
                .map(MarriageHallBooking::getRentAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalBookings", totalBookings);
        summary.put("confirmedBookings", confirmedBookings);
        summary.put("pendingBookings", pendingBookings);
        summary.put("cancelledBookings", cancelledBookings);
        summary.put("totalRevenue", totalRevenue);

        return summary;
    }

    /**
     * Programmatic business rule validation.
     */
    private void validateBusinessRules(HallBookingDTO dto) {
        if (dto.getCustomerName() == null || dto.getCustomerName().trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name cannot be empty.");
        }
        if (dto.getHallName() == null || dto.getHallName().trim().isEmpty()) {
            throw new IllegalArgumentException("Hall name cannot be empty.");
        }
        if (dto.getEventDate() == null) {
            throw new IllegalArgumentException("Event date cannot be null.");
        }
        if (!dto.getEventDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Event date must be in the future (after today: " + LocalDate.now() + ").");
        }
        if (dto.getHallCapacity() == null || dto.getHallCapacity() <= 50) {
            throw new IllegalArgumentException("Hall capacity must be greater than 50.");
        }
        if (dto.getRentAmount() == null || dto.getRentAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Rent amount must be greater than zero.");
        }
        if (dto.getBookingStatus() == null || !VALID_STATUSES.contains(dto.getBookingStatus().toUpperCase())) {
            throw new IllegalArgumentException("Booking status must be valid: PENDING, CONFIRMED, or CANCELLED.");
        }
    }

    /**
     * Converts Entity to DTO.
     */
    private HallBookingDTO toDTO(MarriageHallBooking entity) {
        if (entity == null) return null;
        return new HallBookingDTO(
                entity.getBookingId(),
                entity.getCustomerName(),
                entity.getHallName(),
                entity.getEventDate(),
                entity.getHallCapacity(),
                entity.getRentAmount(),
                entity.getBookingStatus()
        );
    }

    /**
     * Converts DTO to Entity.
     */
    private MarriageHallBooking toEntity(HallBookingDTO dto) {
        if (dto == null) return null;
        return new MarriageHallBooking(
                dto.getBookingId(),
                dto.getCustomerName() != null ? dto.getCustomerName().trim() : null,
                dto.getHallName() != null ? dto.getHallName().trim() : null,
                dto.getEventDate(),
                dto.getHallCapacity(),
                dto.getRentAmount(),
                dto.getBookingStatus() != null ? dto.getBookingStatus().toUpperCase() : null
        );
    }
}
