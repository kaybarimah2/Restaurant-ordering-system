package com.royalsuite.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.royalsuite.backend.dto.OrderItemRequest;
import com.royalsuite.backend.dto.OrderRequest;
import com.royalsuite.backend.entity.*;
import com.royalsuite.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collections;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;

@SpringBootTest
@Transactional
public class OrderSecurityAndManagementTests {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private jakarta.persistence.EntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private User customer;
    private User otherCustomer;
    private Category category;
    private MenuItem menuItem;

    @BeforeEach
    public void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        category = categoryRepository.findByName("Rice Dishes")
                .orElseGet(() -> categoryRepository.save(Category.builder()
                        .name("Rice Dishes")
                        .description("Rice items")
                        .build()));

        menuItem = menuItemRepository.findAll().stream()
                .filter(m -> m.getName().equals("Royal Crown Jollof"))
                .findFirst()
                .orElseGet(() -> menuItemRepository.save(MenuItem.builder()
                        .name("Royal Crown Jollof")
                        .description("Glazed chicken & spiced rice")
                        .price(new BigDecimal("75.00"))
                        .isAvailable(true)
                        .category(category)
                        .build()));

        customer = userRepository.findByUsername("customer")
                .orElseGet(() -> userRepository.save(User.builder()
                        .username("customer")
                        .email("customer@royalsuite.com")
                        .password("password")
                        .role(Role.CUSTOMER)
                        .build()));

        otherCustomer = userRepository.findByUsername("other_customer")
                .orElseGet(() -> userRepository.save(User.builder()
                        .username("other_customer")
                        .email("other@royalsuite.com")
                        .password("password")
                        .role(Role.CUSTOMER)
                        .build()));
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testPlaceOrderCreatesSnapshots() throws Exception {
        OrderRequest request = new OrderRequest();
        request.setOrderType(OrderType.PICKUP);
        OrderItemRequest item = new OrderItemRequest();
        item.setMenuItemId(menuItem.getId());
        item.setQuantity(2);
        request.setItems(Collections.singletonList(item));

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("PLACED")))
                .andExpect(jsonPath("$.orderItems", hasSize(1)))
                .andExpect(jsonPath("$.orderItems[0].itemNameSnapshot", is("Royal Crown Jollof")))
                .andExpect(jsonPath("$.orderItems[0].itemPriceSnapshot", is(75.00)))
                .andExpect(jsonPath("$.orderItems[0].subtotal", is(150.00)));
    }

    @Test
    @WithMockUser(username = "staff", roles = {"STAFF"})
    public void testConfirmOrderOnlyWhenPlacedAndConcurrency() throws Exception {
        Order order = orderRepository.save(Order.builder()
                .customer(customer)
                .orderType(OrderType.PICKUP)
                .status(OrderStatus.PLACED)
                .totalPrice(new BigDecimal("75.00"))
                .build());

        // First confirmation succeeds
        mockMvc.perform(post("/api/orders/" + order.getId() + "/confirm"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CONFIRMED")));

        // Second confirmation does not throw error, returns successfully with CONFIRMED status
        mockMvc.perform(post("/api/orders/" + order.getId() + "/confirm"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CONFIRMED")));
    }

    @Test
    @WithMockUser(username = "staff", roles = {"STAFF"})
    public void testWithholdItemsForPlacedOrders() throws Exception {
        Order order = Order.builder()
                .customer(customer)
                .orderType(OrderType.PICKUP)
                .status(OrderStatus.PLACED)
                .totalPrice(new BigDecimal("75.00"))
                .build();
        
        Order savedOrder = orderRepository.save(order);

        OrderItem orderItem = orderItemRepository.save(OrderItem.builder()
                .order(savedOrder)
                .menuItem(menuItem)
                .itemNameSnapshot("Royal Crown Jollof")
                .itemPriceSnapshot(new BigDecimal("75.00"))
                .quantity(1)
                .subtotal(new BigDecimal("75.00"))
                .build());
        
        savedOrder.setOrderItems(new java.util.ArrayList<>(Collections.singletonList(orderItem)));
        orderRepository.save(savedOrder);

        // GET /api/orders should hide items
        mockMvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + savedOrder.getId() + ")].orderItems").value(hasItem(nullValue())));

        // GET /api/orders/{id} should hide items
        mockMvc.perform(get("/api/orders/" + savedOrder.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderItems", is(nullValue())));

        // Transition to CONFIRMED
        entityManager.clear();
        Order reloaded = orderRepository.findById(savedOrder.getId()).orElseThrow();
        reloaded.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(reloaded);
        entityManager.flush();

        // GET /api/orders/{id} should show items now
        mockMvc.perform(get("/api/orders/" + savedOrder.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderItems", hasSize(1)))
                .andExpect(jsonPath("$.orderItems[0].itemNameSnapshot", is("Royal Crown Jollof")));
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testCustomerOnlyAccessesOwnOrders() throws Exception {
        // Create an order for otherCustomer
        orderRepository.save(Order.builder()
                .customer(otherCustomer)
                .orderType(OrderType.PICKUP)
                .status(OrderStatus.PLACED)
                .totalPrice(new BigDecimal("75.00"))
                .build());

        // Create an order for customer
        Order ownOrder = orderRepository.save(Order.builder()
                .customer(customer)
                .orderType(OrderType.PICKUP)
                .status(OrderStatus.PLACED)
                .totalPrice(new BigDecimal("75.00"))
                .build());

        // Perform GET /api/orders/my
        mockMvc.perform(get("/api/orders/my"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(ownOrder.getId().intValue())));
    }

    @Test
    @WithMockUser(username = "staff", roles = {"STAFF"})
    public void testCancelReturnsSuggestions() throws Exception {
        Order order = Order.builder()
                .customer(customer)
                .orderType(OrderType.PICKUP)
                .status(OrderStatus.PLACED)
                .totalPrice(new BigDecimal("75.00"))
                .build();
        
        Order savedOrder = orderRepository.save(order);

        OrderItem orderItem = orderItemRepository.save(OrderItem.builder()
                .order(savedOrder)
                .menuItem(menuItem)
                .itemNameSnapshot("Royal Crown Jollof")
                .itemPriceSnapshot(new BigDecimal("75.00"))
                .quantity(1)
                .subtotal(new BigDecimal("75.00"))
                .build());
        
        savedOrder.setOrderItems(new java.util.ArrayList<>(Collections.singletonList(orderItem)));
        orderRepository.save(savedOrder);

        // Cancel order via Patch endpoint
        mockMvc.perform(patch("/api/orders/" + savedOrder.getId() + "/status")
                .param("status", "CANCELLED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.order.status", is("CANCELLED")))
                .andExpect(jsonPath("$.suggestions", notNullValue()));
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testRoleChecksRejectUnprivilegedRoles() throws Exception {
        // 1. Menu Create (POST /api/menu)
        mockMvc.perform(post("/api/menu")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isForbidden());

        // 2. Staff Create (POST /api/admin/staff/create)
        mockMvc.perform(post("/api/admin/staff/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isForbidden());

        // 3. Category Create (POST /api/menu/categories)
        mockMvc.perform(post("/api/menu/categories")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isForbidden());
    }
}
