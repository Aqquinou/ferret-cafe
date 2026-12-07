package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.AuthResponse;
import com.ferretcafe.backend.dto.LoginRequest;
import com.ferretcafe.backend.dto.RegisterRequest;
import com.ferretcafe.backend.dto.UserDto;
import com.ferretcafe.backend.entity.Role;
import com.ferretcafe.backend.entity.User;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.exception.DuplicateResourceException;
import com.ferretcafe.backend.repository.RoleRepository;
import com.ferretcafe.backend.repository.UserRepository;
import com.ferretcafe.backend.security.AuthenticatedUserProvider;
import com.ferretcafe.backend.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuthenticatedUserProvider authenticatedUserProvider;

    public AuthService(UserRepository userRepository, RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                       JwtService jwtService, AuthenticatedUserProvider authenticatedUserProvider) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.authenticatedUserProvider = authenticatedUserProvider;
    }

    /** El registro público SIEMPRE crea clientes; el rol nunca viene del cliente. */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Ya existe una cuenta con ese correo");
        }
        Role clientRole = roleRepository.findByName("CLIENTE")
                .orElseThrow(() -> new IllegalStateException("El rol CLIENTE no está inicializado"));

        User user = User.builder()
                .name(request.name().trim())
                .email(email)
                .password(passwordEncoder.encode(request.password()))
                .role(clientRole)
                .build();
        user = userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user), DtoMapper.toUserDto(user));
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.password()));
        } catch (BadCredentialsException ex) {
            throw new BadRequestException("Correo o contraseña incorrectos");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Correo o contraseña incorrectos"));
        return new AuthResponse(jwtService.generateToken(user), DtoMapper.toUserDto(user));
    }

    public UserDto me() {
        return DtoMapper.toUserDto(authenticatedUserProvider.getCurrentUser());
    }

    public static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
