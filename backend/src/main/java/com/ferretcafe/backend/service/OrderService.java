package com.ferretcafe.backend.service;

import com.ferretcafe.backend.dto.OrderDto;
import com.ferretcafe.backend.dto.OrderItemRequest;
import com.ferretcafe.backend.dto.OrderRequest;
import com.ferretcafe.backend.dto.OrderStatusRequest;
import com.ferretcafe.backend.entity.Order;
import com.ferretcafe.backend.entity.OrderDetail;
import com.ferretcafe.backend.entity.OrderStatus;
import com.ferretcafe.backend.entity.Product;
import com.ferretcafe.backend.entity.User;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.exception.ForbiddenException;
import com.ferretcafe.backend.exception.ResourceNotFoundException;
import com.ferretcafe.backend.repository.OrderDetailRepository;
import com.ferretcafe.backend.repository.OrderRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import com.ferretcafe.backend.security.AuthenticatedUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final ProductRepository productRepository;
    private final AuthenticatedUserProvider authenticatedUserProvider;

    public OrderService(OrderRepository orderRepository, OrderDetailRepository orderDetailRepository,
                        ProductRepository productRepository, AuthenticatedUserProvider authenticatedUserProvider) {
        this.orderRepository = orderRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.productRepository = productRepository;
        this.authenticatedUserProvider = authenticatedUserProvider;
    }

    /** Los precios y totales se calculan aquí: el frontend solo envía id y cantidad. */
    @Transactional
    public OrderDto create(OrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new BadRequestException("El pedido debe contener al menos un producto");
        }
        User user = authenticatedUserProvider.getCurrentUser();

        // Agrupar cantidades para no duplicar líneas del mismo producto.
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (OrderItemRequest item : request.items()) {
            if (item == null || item.productId() == null || item.quantity() == null || item.quantity() < 1) {
                throw new BadRequestException("Cada producto debe tener una cantidad mayor a cero");
            }
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        Order order = Order.builder()
                .user(user)
                .orderDate(LocalDateTime.now())
                .status(OrderStatus.PENDIENTE)
                .total(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .build();
        order = orderRepository.save(order);

        BigDecimal total = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = productRepository.findById(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Producto no encontrado: " + entry.getKey()));
            if (!Boolean.TRUE.equals(product.getAvailable())) {
                throw new BadRequestException("El producto " + product.getName() + " no está disponible");
            }
            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(entry.getValue()))
                    .setScale(2, RoundingMode.HALF_UP);
            OrderDetail detail = OrderDetail.builder()
                    .order(order)
                    .product(product)
                    .quantity(entry.getValue())
                    .unitPrice(unitPrice)
                    .subtotal(subtotal)
                    .build();
            orderDetailRepository.save(detail);
            total = total.add(subtotal).setScale(2, RoundingMode.HALF_UP);
        }

        order.setTotal(total);
        orderRepository.save(order);
        return DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order));
    }

    public List<OrderDto> findAllForCurrentUser() {
        if (authenticatedUserProvider.isAdmin()) {
            return orderRepository.findAllByOrderByOrderDateDesc().stream()
                    .map(order -> DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order)))
                    .toList();
        }
        User user = authenticatedUserProvider.getCurrentUser();
        return orderRepository.findByUserOrderByOrderDateDesc(user).stream()
                .map(order -> DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order)))
                .toList();
    }

    public OrderDto findById(Long id) {
        Order order = findEntity(id);
        checkOwnership(order);
        return DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order));
    }

    @Transactional
    public OrderDto updateStatus(Long id, OrderStatusRequest request) {
        Order order = findEntity(id);
        OrderStatus status;
        try {
            status = OrderStatus.valueOf(request.status().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Estado de pedido no válido");
        }
        order.setStatus(status);
        orderRepository.save(order);
        return DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order));
    }

    @Transactional
    public OrderDto cancel(Long id) {
        Order order = findEntity(id);
        checkOwnership(order);
        if (!order.getStatus().equals(OrderStatus.PENDIENTE)) {
            throw new BadRequestException("Solo se pueden cancelar pedidos pendientes");
        }
        order.setStatus(OrderStatus.CANCELADO);
        orderRepository.save(order);
        return DtoMapper.toOrderDto(order, orderDetailRepository.findByOrder(order));
    }

    private void checkOwnership(Order order) {
        if (authenticatedUserProvider.isAdmin()) {
            return;
        }
        User current = authenticatedUserProvider.getCurrentUser();
        if (!order.getUser().getId().equals(current.getId())) {
            throw new ForbiddenException("No puedes consultar pedidos de otros usuarios");
        }
    }

    private Order findEntity(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));
    }
}
