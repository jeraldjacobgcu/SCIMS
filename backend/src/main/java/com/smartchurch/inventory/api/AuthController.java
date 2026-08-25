package com.smartchurch.inventory.api;

import com.smartchurch.inventory.repository.UserAccountRepository;
import org.springframework.security.core.AuthenticationException;
import com.smartchurch.inventory.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager; private final UserAccountRepository users; private final JwtService jwt;
    public AuthController(AuthenticationManager authenticationManager, UserAccountRepository users, JwtService jwt) { this.authenticationManager=authenticationManager; this.users=users; this.jwt=jwt; }
    @PostMapping("/login") public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        try { authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())); }
        catch (AuthenticationException ex) { throw new BadCredentialsException("Invalid email or password"); }
        var user = users.findByEmailIgnoreCase(request.email()).orElseThrow();
        return new LoginResponse(jwt.create(user), UserResponse.from(user));
    }
    @GetMapping("/me") public UserResponse me(Authentication authentication) {
        return users.findByEmailIgnoreCase(authentication.getName()).map(UserResponse::from).orElseThrow();
    }
}
