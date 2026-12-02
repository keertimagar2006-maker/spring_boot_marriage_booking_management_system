package com.example.marriagehall;

import com.example.marriagehall.dto.HallBookingDTO;
import com.example.marriagehall.entity.MarriageHallBooking;
import com.example.marriagehall.exception.BookingConflictException;
import com.example.marriagehall.exception.ResourceNotFoundException;
import com.example.marriagehall.repository.MarriageHallRepository;
import com.example.marriagehall.service.impl.MarriageHallServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MarriageHallServiceTest {

    @Mock
    private MarriageHallRepository repository;

    @InjectMocks
    private MarriageHallServiceImpl service;

    private MarriageHallBooking sampleBooking;
    private HallBookingDTO sampleDTO;
    private LocalDate futureDate;

    @BeforeEach
    void setUp() {
        futureDate = LocalDate.now().plusMonths(2);
        sampleBooking = new MarriageHallBooking(
                1,
                "Rajesh Kumar",
                "Grand Palace Convention Center",
                futureDate,
                500,
                new BigDecimal("75000.00"),
                "CONFIRMED"
        );

        sampleDTO = new HallBookingDTO(
                1,
                "Rajesh Kumar",
                "Grand Palace Convention Center",
                futureDate,
                500,
                new BigDecimal("75000.00"),
                "CONFIRMED"
        );
    }

    @Test
    @DisplayName("Should successfully create a booking when no conflict exists")
    void testCreateBooking_Success() {
        when(repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCase(
                sampleDTO.getHallName(), sampleDTO.getEventDate(), "CANCELLED"))
                .thenReturn(false);

        when(repository.save(any(MarriageHallBooking.class))).thenReturn(sampleBooking);

        HallBookingDTO created = service.createBooking(sampleDTO);

        assertNotNull(created);
        assertEquals("Rajesh Kumar", created.getCustomerName());
        assertEquals("Grand Palace Convention Center", created.getHallName());
        verify(repository, times(1)).save(any(MarriageHallBooking.class));
    }

    @Test
    @DisplayName("Should throw BookingConflictException when double-booking is detected")
    void testCreateBooking_Conflict() {
        when(repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotIgnoreCase(
                sampleDTO.getHallName(), sampleDTO.getEventDate(), "CANCELLED"))
                .thenReturn(true);

        assertThrows(BookingConflictException.class, () -> service.createBooking(sampleDTO));
        verify(repository, never()).save(any(MarriageHallBooking.class));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when booking ID does not exist")
    void testGetBookingById_NotFound() {
        when(repository.findById(999)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getBookingById(999));
    }

    @Test
    @DisplayName("Should retrieve bookings by status")
    void testGetBookingsByStatus() {
        when(repository.findByBookingStatusIgnoreCase("CONFIRMED"))
                .thenReturn(List.of(sampleBooking));

        List<HallBookingDTO> results = service.getBookingsByStatus("CONFIRMED");

        assertEquals(1, results.size());
        assertEquals("CONFIRMED", results.get(0).getBookingStatus());
    }

    @Test
    @DisplayName("Should delete booking when ID exists")
    void testDeleteBooking_Success() {
        when(repository.existsById(1)).thenReturn(true);
        doNothing().when(repository).deleteById(1);

        assertDoesNotThrow(() -> service.deleteBooking(1));
        verify(repository, times(1)).deleteById(1);
    }
}
