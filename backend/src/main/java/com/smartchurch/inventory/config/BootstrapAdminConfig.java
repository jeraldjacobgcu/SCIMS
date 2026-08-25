package com.smartchurch.inventory.config;

import com.smartchurch.inventory.domain.*;
import com.smartchurch.inventory.repository.UserAccountRepository;
import org.slf4j.Logger; import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdminConfig {
    private static final Logger log = LoggerFactory.getLogger(BootstrapAdminConfig.class);
    @Bean ApplicationRunner bootstrapAdmin(UserAccountRepository users, PasswordEncoder encoder,
            @Value("${app.bootstrap-admin-email:}") String email,
            @Value("${app.bootstrap-admin-password:}") String password) {
        return args -> {
            if (users.count() > 0) return;
            if (email.isBlank() || password.isBlank()) {
                log.warn("No users exist. Set APP_ADMIN_EMAIL and APP_ADMIN_PASSWORD, then restart to create the first administrator.");
                return;
            }
            if (password.length() < 12) throw new IllegalStateException("APP_ADMIN_PASSWORD must contain at least 12 characters");
            users.save(new UserAccount(email.trim().toLowerCase(), encoder.encode(password), UserRole.ADMIN));
            log.info("Created bootstrap administrator account for {}", email.trim().toLowerCase());
        };
    }
}
