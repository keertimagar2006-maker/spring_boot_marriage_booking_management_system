package com.example.marriagehall.exception;

/**
 * Exception thrown when a booking conflict occurs (e.g. double booking same hall on same date).
 */
public class BookingConflictException extends RuntimeException {

    public BookingConflictException(String message) {
        super(message);
    }
}
