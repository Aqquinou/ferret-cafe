package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.CategoryDto;
import com.ferretcafe.backend.dto.OrderDetailDto;
import com.ferretcafe.backend.dto.OrderDto;
import com.ferretcafe.backend.dto.ProductDto;
import com.ferretcafe.backend.dto.UserDto;
import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.entity.Order;
import com.ferretcafe.backend.entity.OrderDetail;
import com.ferretcafe.backend.entity.Product;
import com.ferretcafe.backend.entity.User;

import java.util.List;

/** Conversiones entidad -> DTO. Nunca expone contraseñas. */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserDto toUserDto(User user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(),
                user.getRole().getName(), user.getCreatedAt());
    }

    public static CategoryDto toCategoryDto(Category category) {
        return new CategoryDto(category.getId(), category.getName(), category.getDescription(),
                category.getImageUrl(), category.getActive());
    }

    public static ProductDto toProductDto(Product product) {
        return new ProductDto(product.getId(), product.getName(), product.getDescription(),
                product.getPrice(), product.getImageUrl(), product.getCategory().getId(),
                product.getCategory().getName(), product.getAvailable());
    }

    public static OrderDetailDto toOrderDetailDto(OrderDetail detail) {
        return new OrderDetailDto(detail.getId(), detail.getProduct().getId(), detail.getProduct().getName(),
                detail.getProduct().getImageUrl(), detail.getQuantity(), detail.getUnitPrice(), detail.getSubtotal());
    }

    public static OrderDto toOrderDto(Order order, List<OrderDetail> details) {
        return new OrderDto(order.getId(), order.getOrderDate(), order.getStatus().name(), order.getTotal(),
                order.getUser().getId(), order.getUser().getName(),
                details.stream().map(DtoMapper::toOrderDetailDto).toList());
    }
}
