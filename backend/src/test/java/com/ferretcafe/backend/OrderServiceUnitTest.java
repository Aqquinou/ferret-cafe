package com.ferretcafe.backend;

import com.ferretcafe.backend.dto.OrderDto;
import com.ferretcafe.backend.dto.OrderItemRequest;
import com.ferretcafe.backend.dto.OrderRequest;
import com.ferretcafe.backend.entity.Category;
import com.ferretcafe.backend.entity.Order;
import com.ferretcafe.backend.entity.OrderDetail;
import com.ferretcafe.backend.entity.Product;
import com.ferretcafe.backend.entity.Role;
import com.ferretcafe.backend.entity.User;
import com.ferretcafe.backend.exception.BadRequestException;
import com.ferretcafe.backend.repository.OrderDetailRepository;
import com.ferretcafe.backend.repository.OrderRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import com.ferretcafe.backend.security.AuthenticatedUserProvider;
import com.ferretcafe.backend.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Prueba unitaria: el backend ignora cualquier precio enviado por el cliente. */
class OrderServiceUnitTest {

    private OrderRepository orderRepository;
    private OrderDetailRepository detailRepository;
    private ProductRepository productRepository;
    private AuthenticatedUserProvider userProvider;
    private OrderService service;
    private Product product;

    @BeforeEach
    void setUp() {
        orderRepository = Mockito.mock(OrderRepository.class);
        detailRepository = Mockito.mock(OrderDetailRepository.class);
        productRepository = Mockito.mock(ProductRepository.class);
        userProvider = Mockito.mock(AuthenticatedUserProvider.class);

        Category category = Category.builder().id(1L).name("Cafés").build();
        product = Product.builder()
                .id(10L)
                .name("Cappuccino")
                .price(new BigDecimal("62.50"))
                .category(category)
                .available(true)
                .build();

        User user = User.builder()
                .id(1L)
                .name("Cliente")
                .email("cliente@test.local")
                .role(Role.builder().id(1L).name("CLIENTE").build())
                .build();
        Mockito.when(userProvider.getCurrentUser()).thenReturn(user);
        Mockito.when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        Mockito.when(orderRepository.save(Mockito.any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        Mockito.when(detailRepository.findByOrder(Mockito.any(Order.class))).thenReturn(List.of());

        service = new OrderService(orderRepository, detailRepository, productRepository, userProvider);
    }

    @Test
    void calculaTotalesDesdePreciosDeBaseDeDatos() {
        OrderRequest request = new OrderRequest(List.of(new OrderItemRequest(10L, 3)));

        OrderDto result = service.create(request);

        assertThat(result.total()).isEqualByComparingTo("187.50");
        ArgumentCaptor<OrderDetail> captor = ArgumentCaptor.forClass(OrderDetail.class);
        Mockito.verify(detailRepository).save(captor.capture());
        assertThat(captor.getValue().getUnitPrice()).isEqualByComparingTo("62.50");
        assertThat(captor.getValue().getSubtotal()).isEqualByComparingTo("187.50");
    }

    @Test
    void agrupaCantidadesRepetidasDelMismoProducto() {
        OrderRequest request = new OrderRequest(List.of(
                new OrderItemRequest(10L, 1), new OrderItemRequest(10L, 2)));

        OrderDto result = service.create(request);

        assertThat(result.total()).isEqualByComparingTo("187.50");
        Mockito.verify(detailRepository, Mockito.times(1)).save(Mockito.any(OrderDetail.class));
    }

    @Test
    void rechazaProductosNoDisponibles() {
        product.setAvailable(false);
        OrderRequest request = new OrderRequest(List.of(new OrderItemRequest(10L, 1)));

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("no está disponible");
        Mockito.verify(detailRepository, Mockito.never()).save(Mockito.any());
    }

    @Test
    void rechazaCantidadesInvalidas() {
        OrderRequest request = new OrderRequest(List.of(new OrderItemRequest(10L, 0)));

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(BadRequestException.class);
    }
}
