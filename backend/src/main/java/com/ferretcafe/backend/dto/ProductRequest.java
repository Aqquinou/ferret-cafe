package com.ferretcafe.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "El nombre del producto es obligatorio")
        @Size(max = 150)
        String name,

        @Size(max = 500)
        String description,

        @NotNull(message = "El precio es obligatorio")
        @DecimalMin(value = "0.01", message = "El precio debe ser mayor a cero")
        BigDecimal price,

        @Size(max = 500)
        String imageUrl,

        @NotNull(message = "La categoría es obligatoria")
        Long categoryId,

        Boolean available
) {
    public Boolean available() {
        return available == null ? Boolean.TRUE : available;
    }
}
