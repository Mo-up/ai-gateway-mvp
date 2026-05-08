package com.example.aigateway.security;

import com.example.aigateway.apikey.ApiKey;
import com.example.aigateway.apikey.ApiKeyRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Component
public class ApiKeyAuthenticationFilter extends OncePerRequestFilter {

    private final ApiKeyRepository apiKeyRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public ApiKeyAuthenticationFilter(ApiKeyRepository apiKeyRepository, BCryptPasswordEncoder passwordEncoder) {
        this.apiKeyRepository = apiKeyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String rawKey = authHeader.substring(7);
        if (!rawKey.startsWith("sk-")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Use prefix for efficient lookup, then verify with BCrypt
        String prefix = rawKey.length() > 12 ? rawKey.substring(0, 12) : rawKey;
        List<ApiKey> candidates = apiKeyRepository.findByKeyPrefixAndStatus(prefix, "ACTIVE");

        for (ApiKey candidate : candidates) {
            if (passwordEncoder.matches(rawKey, candidate.getKeyHash())) {
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(
                                candidate.getUserId(), candidate.getId(),
                                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER")));
                SecurityContextHolder.getContext().setAuthentication(auth);
                break;
            }
        }

        filterChain.doFilter(request, response);
    }
}
