package com.ferretcafe.backend.repository;

import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findByName(String name);

    boolean existsByName(String name);

    List<Product> findByCategory(Category category);

    List<Product> findByAvailableTrueOrderByIdAsc();

    List<Product> findByCategoryIdOrderByIdAsc(Long categoryId);
}
