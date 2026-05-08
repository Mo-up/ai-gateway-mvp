package com.example.aigateway.auth;

import com.example.aigateway.common.BusinessException;
import com.example.aigateway.security.JwtTokenProvider;
import com.example.aigateway.user.*;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final LoginAuditLogRepository auditLogRepository;
    private final RiskEventRepository riskEventRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @Value("${app.security.login-max-attempts:5}")
    private int maxAttempts;

    @Value("${app.security.login-lock-minutes:15}")
    private int lockMinutes;

    @Value("${jwt.access-token-expiration:3600000}")
    private long accessTokenExpiration;

    public AuthService(UserRepository userRepository, UserSessionRepository sessionRepository,
                       LoginAuditLogRepository auditLogRepository, RiskEventRepository riskEventRepository,
                       BCryptPasswordEncoder passwordEncoder, JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.auditLogRepository = auditLogRepository;
        this.riskEventRepository = riskEventRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new BusinessException(409, "Email already registered");
        }

        User user = User.builder()
                .email(req.getEmail())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .nickname(req.getNickname() != null ? req.getNickname() : req.getEmail())
                .balance(new BigDecimal("2.000000"))
                .status("ACTIVE")
                .role("TRIAL")
                .build();
        user = userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail());

        saveSession(user.getId(), refreshToken, null, null);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(accessTokenExpiration / 1000)
                .user(Map.of("id", user.getId(), "email", user.getEmail(), "role", user.getRole()))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest req, HttpServletRequest request) {
        String ip = getClientIp(request);
        String userAgent = request.getHeader("User-Agent");

        // Check IP rate limit (handled by Bucket4j filter, but double-check in service)
        Optional<User> userOpt = userRepository.findByEmail(req.getEmail());

        // Check if account is locked
        if (userOpt.isPresent() && userOpt.get().isLocked()) {
            auditLog(req.getEmail(), userOpt.get().getId(), ip, false, "Account locked", userAgent);
            throw new BusinessException(429, "Account is locked. Please try again later.");
        }

        // Verify credentials
        if (userOpt.isEmpty() || !passwordEncoder.matches(req.getPassword(), userOpt.get().getPasswordHash())) {
            if (userOpt.isPresent()) {
                incrementFailedAttempts(userOpt.get());
                auditLog(req.getEmail(), userOpt.get().getId(), ip, false, "Wrong password", userAgent);
            } else {
                auditLog(req.getEmail(), null, ip, false, "User not found", userAgent);
            }
            throw new BusinessException(401, "Invalid email or password");
        }

        User user = userOpt.get();

        // Reset login attempts on success
        user.setLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        // Kick old sessions if requested
        if (req.isKickOldSession()) {
            sessionRepository.deleteByUserId(user.getId());
        }

        auditLog(user.getEmail(), user.getId(), ip, true, null, userAgent);

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail());

        saveSession(user.getId(), refreshToken, userAgent, ip);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(accessTokenExpiration / 1000)
                .user(Map.of("id", user.getId(), "email", user.getEmail(), "role", user.getRole()))
                .build();
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest req) {
        if (!jwtTokenProvider.validateToken(req.getRefreshToken()) || !jwtTokenProvider.isRefreshToken(req.getRefreshToken())) {
            throw new BusinessException(401, "Invalid refresh token");
        }

        Long userId = jwtTokenProvider.getUserId(req.getRefreshToken());

        // Verify session exists
        Optional<UserSession> sessionOpt = sessionRepository.findByRefreshToken(req.getRefreshToken());
        if (sessionOpt.isEmpty() || sessionOpt.get().getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BusinessException(401, "Refresh token expired or invalidated");
        }

        // Invalidate old refresh token
        sessionRepository.delete(sessionOpt.get());

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(404, "User not found"));

        if (!"ACTIVE".equals(user.getStatus())) {
            throw new BusinessException(403, "Account is disabled");
        }

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail());

        saveSession(user.getId(), newRefreshToken, null, null);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(accessTokenExpiration / 1000)
                .user(Map.of("id", user.getId(), "email", user.getEmail(), "role", user.getRole()))
                .build();
    }

    @Transactional
    public void sendCode(String email) {
        if (!userRepository.existsByEmail(email)) {
            throw new BusinessException(404, "User not found");
        }
        log.info("Mock sending verification code to {}", email);
        // Mock implementation — in production, send real email
    }

    private void incrementFailedAttempts(User user) {
        user.setLoginAttempts(user.getLoginAttempts() + 1);
        if (user.getLoginAttempts() >= maxAttempts) {
            user.setLockedUntil(LocalDateTime.now().plusMinutes(lockMinutes));

            RiskEvent risk = RiskEvent.builder()
                    .userId(user.getId())
                    .eventType("LOGIN_BRUTE_FORCE")
                    .severity("HIGH")
                    .description("Account locked after " + maxAttempts + " failed attempts")
                    .build();
            riskEventRepository.save(risk);
        }
        userRepository.save(user);
    }

    private void auditLog(String email, Long userId, String ip, boolean success, String reason, String userAgent) {
        LoginAuditLog log = LoginAuditLog.builder()
                .email(email)
                .userId(userId)
                .ipAddress(ip)
                .success(success)
                .failureReason(reason)
                .userAgent(userAgent)
                .build();
        auditLogRepository.save(log);
    }

    private void saveSession(Long userId, String refreshToken, String deviceInfo, String ip) {
        UserSession session = UserSession.builder()
                .userId(userId)
                .refreshToken(refreshToken)
                .deviceInfo(deviceInfo)
                .ipAddress(ip)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();
        sessionRepository.save(session);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isBlank()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
