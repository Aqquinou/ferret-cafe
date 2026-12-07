package com.ferretcafe.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record OrderRequest(
        @NotEmpty(message = "El pedido debe contener al menos un producto")
        @Size(max = 50, message = "El pedido no puede tener más de 50 productos distintos")
        List<@Valid OrderItemRequest> items
) {
}
