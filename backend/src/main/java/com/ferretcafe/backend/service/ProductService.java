package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.ProductDto;
import com.ferretcafe.backend.dto.ProductRequest;
import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.entity.Product;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.exception.DuplicateResourceException;
import com.ferretcafe.backend.exception.ResourceNotFoundException;
import com.ferretcafe.backend.repository.CategoryRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<ProductDto> findAll(Long categoryId, Boolean availableOnly, String search) {
        return productRepository.findAll().stream()
                .filter(p -> categoryId == null || p.getCategory().getId().equals(categoryId))
                .filter(p -> !Boolean.TRUE.equals(availableOnly) || Boolean.TRUE.equals(p.getAvailable()))
                .filter(p -> search == null || search.isBlank()
                        || p.getName().toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT))
                        || (p.getDescription() != null
                        && p.getDescription().toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT))))
                .map(DtoMapper::toProductDto)
                .toList();
    }

    public ProductDto findById(Long id) {
        return DtoMapper.toProductDto(findEntity(id));
    }

    @Transactional
    public ProductDto create(ProductRequest request) {
        String name = request.name().trim();
        if (productRepository.existsByName(name)) {
            throw new DuplicateResourceException("Ya existe un producto con ese nombre");
        }
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));

        Product product = Product.builder()
                .name(name)
                .description(request.description())
                .price(request.price())
                .imageUrl(request.imageUrl())
                .category(category)
                .available(request.available())
                .build();
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto update(Long id, ProductRequest request) {
        Product product = findEntity(id);
        String name = request.name().trim();
        productRepository.findByName(name).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Ya existe un producto con ese nombre");
            }
        });
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));

        product.setName(name);
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());
        product.setCategory(category);
        product.setAvailable(request.available());
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = findEntity(id);
        try {
            productRepository.delete(product);
            productRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new BadRequestException("No se puede eliminar un producto que aparece en pedidos existentes");
        }
    }

    private Product findEntity(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));
    }
}
