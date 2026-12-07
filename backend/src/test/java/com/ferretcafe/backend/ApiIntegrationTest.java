package com.ferretcafe.backend;

import com.ferretcafe.backend.config.DataInitializer;
import com.ferretcafe.backend.repository.CategoryRepository;
import com.ferretcafe.backend.repository.OrderRepository;
import com.ferretcafe.backend.repository.ProductRepository;
import com.ferretcafe.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired UserRepository userRepository;
    @Autowired ProductRepository productRepository;
    @Autowired CategoryRepository categoryRepository;
    @Autowired OrderRepository orderRepository;
    @Autowired DataInitializer dataInitializer;

    @Test
    void registroPublicoSiempreCreaClienteYLoginDevuelveToken() throws Exception {
        String email = "cliente-" + UUID.randomUUID() + "@test.local";
        String token = register(email, "Cliente Prueba", "secreto123");

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("CLIENTE"));

        String loginToken = login(email, "secreto123");
        assertThat(loginToken).isNotBlank();
    }

    @Test
    void catalogoPublicoFuncionaYEscriturasRequierenRol() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());

        String body = objectMapper.writeValueAsString(Map.of(
                "name", "Producto prueba " + UUID.randomUUID(),
                "price", 10,
                "categoryId", categoryRepository.findAll().getFirst().getId(),
                "available", true));

        mockMvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());

        String clientToken = register("cliente-write-" + UUID.randomUUID() + "@test.local", "Cliente", "secreto123");
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden());

        String adminToken = login("superadmin@test.local", "test-superadmin-password");
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(10));
    }

    @Test
    void totalDelPedidoSeCalculaEnBackend() throws Exception {
        String token = register("cliente-order-" + UUID.randomUUID() + "@test.local", "Cliente", "secreto123");
        Long productId = productRepository.findByName("Latte de vainilla").orElseThrow().getId();

        String body = objectMapper.writeValueAsString(Map.of(
                "items", List.of(Map.of("productId", productId, "quantity", 2))));

        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(136.00))
                .andExpect(jsonPath("$.items[0].unitPrice").value(68.00))
                .andExpect(jsonPath("$.status").value("PENDIENTE"));
    }

    @Test
    void clienteNoPuedeVerPedidosDeOtrosUsuarios() throws Exception {
        String ownerToken = register("owner-" + UUID.randomUUID() + "@test.local", "Dueño", "secreto123");
        String otherToken = register("other-" + UUID.randomUUID() + "@test.local", "Otro", "secreto123");
        Long productId = productRepository.findByName("Croissant").orElseThrow().getId();
        String body = objectMapper.writeValueAsString(Map.of(
                "items", List.of(Map.of("productId", productId, "quantity", 1))));

        String response = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long orderId = objectMapper.readTree(response).get("id").asLong();

        mockMvc.perform(get("/api/orders/" + orderId).header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/orders/" + orderId).header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/orders").header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + orderId + ")]").isEmpty());
    }

    @Test
    void inicializacionEsIdempotente() {
        long usersBefore = userRepository.count();
        long productsBefore = productRepository.count();
        long categoriesBefore = categoryRepository.count();

        ApplicationArguments args = new DefaultApplicationArguments(new String[0]);
        dataInitializer.run(args);
        dataInitializer.run(args);

        assertThat(userRepository.count()).isEqualTo(usersBefore);
        assertThat(productRepository.count()).isEqualTo(productsBefore);
        assertThat(categoryRepository.count()).isEqualTo(categoriesBefore);
        assertThat(orderRepository.count()).isGreaterThanOrEqualTo(0);
    }

    private String register(String email, String name, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "name", name, "email", email, "password", password));
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("CLIENTE"))
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asString();
    }

    private String login(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of("email", email, "password", password));
        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asString();
    }
}
