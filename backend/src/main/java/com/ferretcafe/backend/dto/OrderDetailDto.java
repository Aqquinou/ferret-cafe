package com.ferretcafe.backend.dto;

import java.math.BigDecimal;

public record OrderDetailDto(
        Long id,
        Long productId,
        String productName,
        String imageUrl,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
}
