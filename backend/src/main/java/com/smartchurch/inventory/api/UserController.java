package com.smartchurch.inventory.api;

import com.smartchurch.inventory.domain.*;
import com.smartchurch.inventory.repository.UserAccountRepository;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/users")
public class UserController {
    private final UserAccountRepository users; private final PasswordEncoder encoder;
    public UserController(UserAccountRepository users, PasswordEncoder encoder) { this.users=users; this.encoder=encoder; }
    @GetMapping public List<UserResponse> all() { return users.findAll().stream().map(UserResponse::from).toList(); }
    @PostMapping public UserResponse create(@Valid @RequestBody CreateUserRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) throw new IllegalArgumentException("Email address already exists");
        return UserResponse.from(users.save(new UserAccount(email, encoder.encode(request.password()), request.role())));
    }
    @PatchMapping("/{id}/status") public UserResponse status(@PathVariable Long id, @RequestBody UserStatusRequest request, Authentication auth) {
        UserAccount user = users.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getEmail().equalsIgnoreCase(auth.getName()) && !request.enabled()) throw new IllegalArgumentException("You cannot deactivate your own account");
        user.setEnabled(request.enabled()); return UserResponse.from(users.save(user));
    }
}
