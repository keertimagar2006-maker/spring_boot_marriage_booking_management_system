package com.example.marriagehall.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

/**
 * Entity class representing a Marriage Hall Booking.
 * Mapped to the 'MarriageHallBookings' table in the MySQL database.
 */
@Entity
@Table(name = "MarriageHallBookings")
public class MarriageHallBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BookingID")
    private Integer bookingId;

    @Column(name = "CustomerName", nullable = false, length = 100)
    private String customerName;

    @Column(name = "HallName", nullable = false, length = 100)
    private String hallName;

    @Column(name = "EventDate", nullable = false)
    private LocalDate eventDate;

    @Column(name = "HallCapacity", nullable = false)
    private Integer hallCapacity;

    @Column(name = "RentAmount", nullable = false, precision = 10, scale = 2)
    private BigDecimal rentAmount;

    @Column(name = "BookingStatus", nullable = false, length = 20)
    private String bookingStatus;

    /**
     * Default no-argument constructor (required by JPA/Hibernate)
     */
    public MarriageHallBooking() {
    }

    /**
     * Parameterized constructor without BookingID (for new entity creation)
     */
    public MarriageHallBooking(String customerName, String hallName, LocalDate eventDate,
                               Integer hallCapacity, BigDecimal rentAmount, String bookingStatus) {
        this.customerName = customerName;
        this.hallName = hallName;
        this.eventDate = eventDate;
        this.hallCapacity = hallCapacity;
        this.rentAmount = rentAmount;
        this.bookingStatus = bookingStatus;
    }

    /**
     * Full parameterized constructor
     */
    public MarriageHallBooking(Integer bookingId, String customerName, String hallName,
                               LocalDate eventDate, Integer hallCapacity, BigDecimal rentAmount,
                               String bookingStatus) {
        this.bookingId = bookingId;
        this.customerName = customerName;
        this.hallName = hallName;
        this.eventDate = eventDate;
        this.hallCapacity = hallCapacity;
        this.rentAmount = rentAmount;
        this.bookingStatus = bookingStatus;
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
        this.bookingStatus = bookingStatus;
    }

    // --- equals, hashCode and toString ---

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        MarriageHallBooking that = (MarriageHallBooking) o;
        return Objects.equals(bookingId, that.bookingId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(bookingId);
    }

    @Override
    public String toString() {
        return "MarriageHallBooking{" +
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
