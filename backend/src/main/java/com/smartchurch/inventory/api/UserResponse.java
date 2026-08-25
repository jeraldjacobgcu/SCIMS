package com.smartchurch.inventory.api;
import com.smartchurch.inventory.domain.*;
import java.time.Instant;
public record UserResponse(Long id, String email, UserRole role, boolean enabled, Instant createdAt) {
    public static UserResponse from(UserAccount user) { return new UserResponse(user.getId(), user.getEmail(), user.getRole(), user.isEnabled(), user.getCreatedAt()); }
}
