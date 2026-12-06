package com.smartcareer.backend.exception;

public class CooldownActiveException extends RuntimeException {

    private final long secondsRemaining;

    public CooldownActiveException(long secondsRemaining, String message) {
        super(message);
        this.secondsRemaining = secondsRemaining;
    }

    public long getSecondsRemaining() {
        return secondsRemaining;
    }
}
