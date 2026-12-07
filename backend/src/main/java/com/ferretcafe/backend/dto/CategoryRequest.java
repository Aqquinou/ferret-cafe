package com.ferretcafe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "El nombre de la categoría es obligatorio")
        @Size(max = 100)
        String name,

        @Size(max = 300)
        String description,

        @Size(max = 500)
        String imageUrl,

        Boolean active
) {
    public Boolean active() {
        return active == null ? Boolean.TRUE : active;
    }
}
