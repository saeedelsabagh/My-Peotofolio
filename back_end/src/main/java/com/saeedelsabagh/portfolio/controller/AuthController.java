package com.saeedelsabagh.portfolio.controller;

import com.saeedelsabagh.portfolio.dto.AdminLoginRequest;
import com.saeedelsabagh.portfolio.security.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final CookieCsrfTokenRepository csrfTokens;

    @GetMapping("/csrf")
    public ResponseEntity<CsrfResponse> csrf(CsrfToken token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(new CsrfResponse(token.getHeaderName(), token.getToken()));
    }

    @PostMapping("/login")
    public ResponseEntity<Void> login(
            @Valid @RequestBody AdminLoginRequest login,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        authService.login(login.email(), login.password());
        request.changeSessionId();
        csrfTokens.saveToken(null, request, response);
        return ResponseEntity.noContent().build();
    }

    public record CsrfResponse(String headerName, String token) {}
}
