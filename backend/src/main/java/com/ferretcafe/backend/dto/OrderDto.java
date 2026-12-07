package com.ferretcafe.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderDto(
        Long id,
        LocalDateTime orderDate,
        String status,
        BigDecimal total,
        Long userId,
        String userName,
        List<OrderDetailDto> items
) {
}
