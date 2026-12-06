package com.smartcareer.backend.util;

public class PhoneUtils {

    /**
     * Normalizes an incoming phone number into canonical "+<countryCode> <nationalNumber>" format.
     * For Indian numbers (10 digits or 12 digits starting with 91), standardizes to "+91 XXXXXXXXXX".
     */
    public static String normalizePhone(String rawPhone) {
        if (rawPhone == null || rawPhone.isBlank()) {
            return null;
        }

        String trimmed = rawPhone.trim();
        String digitsOnly = trimmed.replaceAll("[^0-9]", "");
        if (digitsOnly.isEmpty()) {
            return null;
        }

        // Standard Indian 10 digits
        if (digitsOnly.length() == 10) {
            return "+91 " + digitsOnly;
        }

        // Indian 12 digits starting with 91
        if (digitsOnly.length() == 12 && digitsOnly.startsWith("91")) {
            return "+91 " + digitsOnly.substring(2);
        }

        // If explicitly starts with + and country code with space
        if (trimmed.startsWith("+") && trimmed.contains(" ")) {
            String[] parts = trimmed.split("\\s+", 2);
            String country = parts[0].replaceAll("[^0-9+]", "");
            String num = parts[1].replaceAll("[^0-9]", "");
            if (!country.isEmpty() && !num.isEmpty()) {
                return country + " " + num;
            }
        }

        // Fallback: if starts with + and has 11+ digits, take last 10 as national number for India
        if (digitsOnly.length() > 10) {
            String national = digitsOnly.substring(digitsOnly.length() - 10);
            return "+91 " + national;
        }

        return trimmed;
    }

    /**
     * Extracts the 10-digit national number from an Indian phone string if applicable.
     */
    public static String extract10Digits(String rawPhone) {
        if (rawPhone == null || rawPhone.isBlank()) {
            return "";
        }
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.length() >= 10) {
            return digits.substring(digits.length() - 10);
        }
        return digits;
    }
}
