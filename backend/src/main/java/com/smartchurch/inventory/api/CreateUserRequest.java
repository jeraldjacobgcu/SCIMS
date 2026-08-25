package com.smartchurch.inventory.api;
import com.smartchurch.inventory.domain.UserRole;
import jakarta.validation.constraints.*;
public record CreateUserRequest(@Email @NotBlank String email, @NotBlank @Size(min=12, max=72) String password, @NotNull UserRole role) {}
