package com.smartcareer.backend.service;

import java.time.Duration;
import java.time.Instant;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

@Service
public class RateLimiterService {

    private final Map<String, LinkedList<Instant>> requestHistory = new ConcurrentHashMap<>();

    /**
     * Checks if a request for the given key is permitted within the sliding window,
     * and records the request timestamp if permitted.
     *
     * @param key client identifier (e.g. IP address or email/phone)
     * @param maxRequests maximum allowed requests within the window
     * @param window time window duration
     * @return true if allowed; false if rate limit exceeded
     */
    public synchronized boolean tryAcquire(String key, int maxRequests, Duration window) {
        if (key == null || key.isBlank()) {
            return true;
        }

        Instant now = Instant.now();
        Instant cutoff = now.minus(window);

        LinkedList<Instant> timestamps = requestHistory.computeIfAbsent(key, k -> new LinkedList<>());

        // Evict expired entries
        Iterator<Instant> iterator = timestamps.iterator();
        while (iterator.hasNext()) {
            if (iterator.next().isBefore(cutoff)) {
                iterator.remove();
            } else {
                break;
            }
        }

        if (timestamps.size() >= maxRequests) {
            return false;
        }

        timestamps.add(now);
        return true;
    }

    /**
     * Clears all recorded entries (useful for tests).
     */
    public synchronized void reset() {
        requestHistory.clear();
    }
}
