package com.example.marriagehall.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Data Transfer Object (DTO) for Marriage Hall Booking requests and responses.
 * Implements validation rules required by business specifications.
 */
public class HallBookingDTO {

    private Integer bookingId;

    @NotBlank(message = "Customer name cannot be empty")
    @Size(min = 2, max = 100, message = "Customer name must be between 2 and 100 characters")
    private String customerName;

    @NotBlank(message = "Hall name cannot be empty")
    @Size(min = 2, max = 100, message = "Hall name must be between 2 and 100 characters")
    private String hallName;

    @NotNull(message = "Event date is required")
    @Future(message = "Event date must be in the future")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate eventDate;

    @NotNull(message = "Hall capacity is required")
    @Min(value = 51, message = "Hall capacity must be greater than 50")
    private Integer hallCapacity;

    @NotNull(message = "Rent amount is required")
    @DecimalMin(value = "0.01", message = "Rent amount must be greater than zero")
    private BigDecimal rentAmount;

    @NotBlank(message = "Booking status cannot be empty")
    @Pattern(
        regexp = "^(?i)(PENDING|CONFIRMED|CANCELLED)$",
        message = "Booking status must be valid (PENDING, CONFIRMED, CANCELLED)"
    )
    private String bookingStatus;

    /**
     * Default no-argument constructor
     */
    public HallBookingDTO() {
    }

    /**
     * Parameterized constructor without bookingId
     */
    public HallBookingDTO(String customerName, String hallName, LocalDate eventDate,
                          Integer hallCapacity, BigDecimal rentAmount, String bookingStatus) {
        this.customerName = customerName;
        this.hallName = hallName;
        this.eventDate = eventDate;
        this.hallCapacity = hallCapacity;
        this.rentAmount = rentAmount;
        this.bookingStatus = bookingStatus != null ? bookingStatus.toUpperCase() : null;
    }

    /**
     * Full parameterized constructor
     */
    public HallBookingDTO(Integer bookingId, String customerName, String hallName,
                          LocalDate eventDate, Integer hallCapacity, BigDecimal rentAmount,
                          String bookingStatus) {
        this.bookingId = bookingId;
        this.customerName = customerName;
        this.hallName = hallName;
        this.eventDate = eventDate;
        this.hallCapacity = hallCapacity;
        this.rentAmount = rentAmount;
        this.bookingStatus = bookingStatus != null ? bookingStatus.toUpperCase() : null;
    }

    // --- Getters and Setters ---

    public Integer getBookingId() {
        return bookingId;
    }

    public void setBookingId(Integer bookingId) {
        this.bookingId = bookingId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getHallName() {
        return hallName;
    }

    public void setHallName(String hallName) {
        this.hallName = hallName;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDate eventDate) {
        this.eventDate = eventDate;
    }

    public Integer getHallCapacity() {
        return hallCapacity;
    }

    public void setHallCapacity(Integer hallCapacity) {
        this.hallCapacity = hallCapacity;
    }

    public BigDecimal getRentAmount() {
        return rentAmount;
    }

    public void setRentAmount(BigDecimal rentAmount) {
        this.rentAmount = rentAmount;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus != null ? bookingStatus.toUpperCase() : null;
    }

    @Override
    public String toString() {
        return "HallBookingDTO{" +
                "bookingId=" + bookingId +
                ", customerName='" + customerName + '\'' +
                ", hallName='" + hallName + '\'' +
                ", eventDate=" + eventDate +
                ", hallCapacity=" + hallCapacity +
                ", rentAmount=" + rentAmount +
                ", bookingStatus='" + bookingStatus + '\'' +
                '}';
    }
}
