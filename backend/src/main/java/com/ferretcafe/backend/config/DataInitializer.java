package com.ferretcafe.backend.config;

import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.entity.Product;
import com.ferretcafe.backend.entity.Role;
import com.ferretcafe.backend.entity.User;
import com.ferretcafe.backend.repository.CategoryRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import com.ferretcafe.backend.repository.RoleRepository;
import com.ferretcafe.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Datos iniciales idempotentes: roles, SuperAdmin, categorías y productos de demostración.
 * El SuperAdmin se crea sólo si no existe, usando variables de entorno.
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ferret.superadmin.name:Ferret Master}")
    private String superAdminName;

    @Value("${ferret.superadmin.email:superadmin@ferretcafe.mx}")
    private String superAdminEmail;

    @Value("${ferret.superadmin.password:change-me-superadmin}")
    private String superAdminPassword;

    public DataInitializer(RoleRepository roleRepository, UserRepository userRepository,
                           CategoryRepository categoryRepository, ProductRepository productRepository,
                           PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role superAdminRole = role("SUPERADMIN");
        role("ADMIN");
        role("CLIENTE");

        String email = superAdminEmail.trim().toLowerCase();
        if (!userRepository.existsByEmail(email)) {
            userRepository.save(User.builder()
                    .name(superAdminName)
                    .email(email)
                    .password(passwordEncoder.encode(superAdminPassword))
                    .role(superAdminRole)
                    .build());
        }

        Category cafes = category("Cafés", "Cafés de especialidad preparados con cariño.", "/images/categories/cafes.jpg");
        Category frias = category("Bebidas frías", "Refrescos naturales para los días cálidos.", "/images/categories/frias.jpg");
        Category postres = category("Postres", "Pequeños placeres recién horneados.", "/images/categories/postres.jpg");
        Category panaderia = category("Panadería", "Hojaldres y panes de masa madre.", "/images/categories/panaderia.jpg");

        product("Latte de vainilla", "Espresso suave con leche cremosa y un toque de vainilla.",
                "68.00", "/images/products/latte-vainilla.jpg", cafes);
        product("Cappuccino", "Espresso, leche texturizada y espuma densa. Clásico y reconfortante.",
                "62.00", "/images/products/cappuccino.jpg", cafes);
        product("Mocha", "Café, chocolate y leche: el abrazo perfecto para la tarde.",
                "72.00", "/images/products/mocha.jpg", cafes);
        product("Cold Brew", "Café de extracción lenta, servido con hielo. Naturalmente dulce.",
                "65.00", "/images/products/cold-brew.jpg", frias);
        product("Matcha Latte", "Matcha ceremonial con leche, delicado y lleno de calor.",
                "75.00", "/images/products/matcha-latte.jpg", frias);
        product("Cheesecake", "Pastel de queso con coulis de frutos rojos.",
                "85.00", "/images/products/cheesecake.jpg", postres);
        product("Brownie", "Brownie de chocolate oscuro, húmedo por dentro.",
                "55.00", "/images/products/brownie.jpg", postres);
        product("Croissant", "Hojaldre dorado y mantecoso, recién horneado cada mañana.",
                "48.00", "/images/products/croissant.jpg", panaderia);
    }

    private Role role(String name) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(Role.builder().name(name).build()));
    }

    private Category category(String name, String description, String imageUrl) {
        return categoryRepository.findByName(name)
                .orElseGet(() -> categoryRepository.save(Category.builder()
                        .name(name)
                        .description(description)
                        .imageUrl(imageUrl)
                        .active(true)
                        .build()));
    }

    private void product(String name, String description, String price, String imageUrl, Category category) {
        if (!productRepository.existsByName(name)) {
            productRepository.save(Product.builder()
                    .name(name)
                    .description(description)
                    .price(new BigDecimal(price))
                    .imageUrl(imageUrl)
                    .category(category)
                    .available(true)
                    .build());
        }
    }
}
