package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.CategoryDto;
import com.ferretcafe.backend.dto.CategoryRequest;
import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.exception.DuplicateResourceException;
import com.ferretcafe.backend.exception.ResourceNotFoundException;
import com.ferretcafe.backend.repository.CategoryRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public List<CategoryDto> findAll(Boolean activeOnly) {
        return categoryRepository.findAll().stream()
                .filter(c -> !Boolean.TRUE.equals(activeOnly) || Boolean.TRUE.equals(c.getActive()))
                .map(DtoMapper::toCategoryDto)
                .toList();
    }

    public CategoryDto findById(Long id) {
        return DtoMapper.toCategoryDto(findEntity(id));
    }

    @Transactional
    public CategoryDto create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByName(name)) {
            throw new DuplicateResourceException("Ya existe una categoría con ese nombre");
        }
        Category category = Category.builder()
                .name(name)
                .description(request.description())
                .imageUrl(request.imageUrl())
                .active(request.active())
                .build();
        return DtoMapper.toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public CategoryDto update(Long id, CategoryRequest request) {
        Category category = findEntity(id);
        String name = request.name().trim();
        categoryRepository.findByName(name).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Ya existe una categoría con ese nombre");
            }
        });
        category.setName(name);
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setActive(request.active());
        return DtoMapper.toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = findEntity(id);
        if (!productRepository.findByCategory(category).isEmpty()) {
            throw new BadRequestException("No se puede eliminar una categoría que tiene productos asociados");
        }
        categoryRepository.delete(category);
    }

    private Category findEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
    }
}
