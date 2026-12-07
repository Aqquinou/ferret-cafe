package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.UserDto;
import com.ferretcafe.backend.dto.UserRequest;
import com.ferretcafe.backend.entity.Role;
import com.ferretcafe.backend.entity.User;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.exception.DuplicateResourceException;
import com.ferretcafe.backend.exception.ForbiddenException;
import com.ferretcafe.backend.exception.ResourceNotFoundException;
import com.ferretcafe.backend.repository.RoleRepository;
import com.ferretcafe.backend.repository.UserRepository;
import com.ferretcafe.backend.security.AuthenticatedUserProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticatedUserProvider authenticatedUserProvider;

    public UserService(UserRepository userRepository, RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder, AuthenticatedUserProvider authenticatedUserProvider) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticatedUserProvider = authenticatedUserProvider;
    }

    public List<UserDto> findAll() {
        return userRepository.findAll().stream().map(DtoMapper::toUserDto).toList();
    }

    public UserDto findById(Long id) {
        return DtoMapper.toUserDto(findEntity(id));
    }

    @Transactional
    public UserDto create(UserRequest request) {
        String email = AuthService.normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Ya existe una cuenta con ese correo");
        }
        if (request.password() == null || request.password().isBlank()) {
            throw new BadRequestException("La contraseña es obligatoria al crear un usuario");
        }
        Role role = resolveAssignableRole(request.role());
        User user = User.builder()
                .name(request.name().trim())
                .email(email)
                .password(passwordEncoder.encode(request.password()))
                .role(role)
                .build();
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public UserDto update(Long id, UserRequest request) {
        User user = findEntity(id);
        String email = AuthService.normalizeEmail(request.email());
        userRepository.findByEmail(email).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Ya existe una cuenta con ese correo");
            }
        });
        Role role = resolveAssignableRole(request.role());
        // Un SUPERADMIN existente conserva su rol; ningún endpoint puede otorgarlo.
        if ("SUPERADMIN".equals(user.getRole().getName())) {
            role = user.getRole();
        }
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setRole(role);
        if (request.password() != null && !request.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.password()));
        }
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public void delete(Long id) {
        User user = findEntity(id);
        User current = authenticatedUserProvider.getCurrentUser();
        if (current.getId().equals(id)) {
            throw new ForbiddenException("No puedes eliminar tu propia cuenta");
        }
        if ("SUPERADMIN".equals(user.getRole().getName())) {
            throw new ForbiddenException("No se puede eliminar al SuperAdministrador");
        }
        userRepository.delete(user);
    }

    /** Solo se pueden asignar CLIENTE y ADMIN desde la API. */
    private Role resolveAssignableRole(String name) {
        String roleName = name == null ? "" : name.trim().toUpperCase();
        if (!roleName.equals("CLIENTE") && !roleName.equals("ADMIN")) {
            throw new BadRequestException("El rol debe ser CLIENTE o ADMIN");
        }
        return roleRepository.findByName(roleName)
                .orElseThrow(() -> new IllegalStateException("El rol " + roleName + " no está inicializado"));
    }

    private User findEntity(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }
}
