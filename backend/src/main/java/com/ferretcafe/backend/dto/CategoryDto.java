package com.ferretcafe.backend.dto;

public record CategoryDto(
        Long id,
        String name,
        String description,
        String imageUrl,
        Boolean active
) {
}
