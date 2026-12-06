package com.smartcareer.backend.dto.account;

public class SecurityOverviewResponse {

    private String email;
    private String phone;
    private boolean accountSecured;
    private boolean hasPassword;
    private String securityStatus;

    public SecurityOverviewResponse() {
    }

    public SecurityOverviewResponse(String email, String phone, boolean accountSecured, boolean hasPassword, String securityStatus) {
        this.email = email;
        this.phone = phone;
        this.accountSecured = accountSecured;
        this.hasPassword = hasPassword;
        this.securityStatus = securityStatus;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public boolean isAccountSecured() {
        return accountSecured;
    }

    public void setAccountSecured(boolean accountSecured) {
        this.accountSecured = accountSecured;
    }

    public boolean isHasPassword() {
        return hasPassword;
    }

    public void setHasPassword(boolean hasPassword) {
        this.hasPassword = hasPassword;
    }

    public String getSecurityStatus() {
        return securityStatus;
    }

    public void setSecurityStatus(String securityStatus) {
        this.securityStatus = securityStatus;
    }
}
