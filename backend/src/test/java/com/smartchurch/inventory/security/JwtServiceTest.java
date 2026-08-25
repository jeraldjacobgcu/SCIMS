package com.smartchurch.inventory.security;

import com.smartchurch.inventory.domain.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {
    @Test void createsAndReadsSignedToken() {
        JwtService jwt = new JwtService("test-secret-that-is-long-enough-for-hs256-signing", 30);
        UserAccount user = new UserAccount("admin@example.org", "hash", UserRole.ADMIN);
        String token = jwt.create(user);
        assertThat(jwt.isValid(token)).isTrue();
        assertThat(jwt.subject(token)).isEqualTo("admin@example.org");
    }
    @Test void rejectsTamperedToken() {
        JwtService jwt = new JwtService("test-secret-that-is-long-enough-for-hs256-signing", 30);
        String token = jwt.create(new UserAccount("user@example.org", "hash", UserRole.USER));
        assertThat(jwt.isValid(token + "tampered")).isFalse();
    }
}
