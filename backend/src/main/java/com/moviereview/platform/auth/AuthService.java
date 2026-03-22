package com.moviereview.platform.auth;

import com.moviereview.platform.dto.auth.AuthResponse;
import com.moviereview.platform.dto.auth.LoginRequest;
import com.moviereview.platform.dto.auth.RefreshTokenRequest;
import com.moviereview.platform.dto.auth.RegisterRequest;
import com.moviereview.platform.dto.auth.UserResponse;
import com.moviereview.platform.entity.Role;
import com.moviereview.platform.entity.User;
import com.moviereview.platform.exception.BadRequestException;
import com.moviereview.platform.exception.ResourceNotFoundException;
import com.moviereview.platform.repository.RoleRepository;
import com.moviereview.platform.repository.UserRepository;
import com.moviereview.platform.security.AppUserDetails;
import com.moviereview.platform.security.JwtService;
import io.jsonwebtoken.JwtException;
import java.util.Map;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;

    public AuthService(
        UserRepository userRepository,
        RoleRepository roleRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        UserDetailsService userDetailsService,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email is already registered");
        }

        Role userRole = roleRepository
            .findByName("USER")
            .orElseThrow(() -> new ResourceNotFoundException("Default USER role not found"));

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(request.email().toLowerCase().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.getRoles().add(userRole);

        User savedUser = userRepository.save(user);
        AppUserDetails userDetails = loadAppUserDetails(savedUser.getEmail());
        return buildAuthResponse(userDetails);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().toLowerCase().trim();

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, request.password())
        );

        AppUserDetails userDetails = extractUserDetails(authentication, email);

        return buildAuthResponse(userDetails);
    }

    public AuthResponse refresh(RefreshTokenRequest request) {
        try {
            String refreshToken = request.refreshToken().trim();
            String email = jwtService.extractUsername(refreshToken);
            AppUserDetails userDetails = loadAppUserDetails(email);

            if (!jwtService.isRefreshTokenValid(refreshToken, userDetails.getUsername())) {
                throw new BadRequestException("Invalid or expired refresh token");
            }

            return buildAuthResponse(userDetails);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BadRequestException("Invalid or expired refresh token");
        }
    }

    private UserResponse toUserResponse(AppUserDetails userDetails) {
        return new UserResponse(
            userDetails.getId(),
            userDetails.getName(),
            userDetails.getUsername(),
            userDetails.getRoles()
        );
    }

    private AppUserDetails extractUserDetails(Authentication authentication, String email) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof AppUserDetails appUserDetails) {
            return appUserDetails;
        }

        return loadAppUserDetails(email);
    }

    private AppUserDetails loadAppUserDetails(String email) {
        Object loadedUser = userDetailsService.loadUserByUsername(email);
        if (loadedUser instanceof AppUserDetails appUserDetails) {
            return appUserDetails;
        }
        throw new ResourceNotFoundException("Authenticated user not found");
    }

    private AuthResponse buildAuthResponse(AppUserDetails userDetails) {
        String accessToken = jwtService.generateAccessToken(
            userDetails.getUsername(),
            Map.of("roles", userDetails.getRoles())
        );
        String refreshToken = jwtService.generateRefreshToken(userDetails.getUsername());

        return new AuthResponse(
            accessToken,
            refreshToken,
            "Bearer",
            jwtService.getAccessExpirationMs(),
            jwtService.getRefreshExpirationMs(),
            toUserResponse(userDetails)
        );
    }
}
