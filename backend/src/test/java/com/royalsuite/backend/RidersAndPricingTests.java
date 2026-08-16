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
public class RidersAndPricingTests {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RiderRepository riderRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private User customer;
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
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testPriceCalculationWithRoyal10Promo() throws Exception {
        OrderRequest request = new OrderRequest();
        request.setOrderType(OrderType.DELIVERY);
        request.setDeliveryAddress("University of Ghana, Legon");
        request.setPromoCode("ROYAL10");
        request.setTipAmount(new BigDecimal("10.00"));

        OrderItemRequest item = new OrderItemRequest();
        item.setMenuItemId(menuItem.getId());
        item.setQuantity(2);
        request.setItems(Collections.singletonList(item));

        // Calculation check:
        // Item Total: 150.00
        // Discount (10%): 15.00
        // Service Fee: 5.00
        // Delivery Fee: 15.00
        // Delivery Discount: 0.00
        // Tip: 10.00
        // Total: 150.00 - 15.00 + 5.00 + 15.00 - 0.00 + 10.00 = 165.00

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderType", is("DELIVERY")))
                .andExpect(jsonPath("$.discountAmount", is(15.0)))
                .andExpect(jsonPath("$.serviceFee", is(5.0)))
                .andExpect(jsonPath("$.deliveryFee", is(15.0)))
                .andExpect(jsonPath("$.deliveryDiscount", is(0)))
                .andExpect(jsonPath("$.tipAmount", is(10.0)))
                .andExpect(jsonPath("$.totalPrice", is(165.0)));
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testPriceCalculationWithFreeDeliveryPromo() throws Exception {
        OrderRequest request = new OrderRequest();
        request.setOrderType(OrderType.DELIVERY);
        request.setDeliveryAddress("University of Ghana, Legon");
        request.setPromoCode("FREEDELIVERY");
        request.setTipAmount(new BigDecimal("5.00"));

        OrderItemRequest item = new OrderItemRequest();
        item.setMenuItemId(menuItem.getId());
        item.setQuantity(2);
        request.setItems(Collections.singletonList(item));

        // Calculation check:
        // Item Total: 150.00
        // Discount (Royal10): 0.00
        // Service Fee: 5.00
        // Delivery Fee: 15.00
        // Delivery Discount: 15.00
        // Tip: 5.00
        // Total: 150.00 - 0.00 + 5.00 + 15.00 - 15.00 + 5.00 = 160.00

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderType", is("DELIVERY")))
                .andExpect(jsonPath("$.discountAmount", is(0)))
                .andExpect(jsonPath("$.serviceFee", is(5.0)))
                .andExpect(jsonPath("$.deliveryFee", is(15.0)))
                .andExpect(jsonPath("$.deliveryDiscount", is(15.0)))
                .andExpect(jsonPath("$.tipAmount", is(5.0)))
                .andExpect(jsonPath("$.totalPrice", is(160.0)));
    }

    @Test
    @WithMockUser(username = "customer", roles = {"CUSTOMER"})
    public void testRiderEndpointsRejectCustomer() throws Exception {
        // Customer should not list all riders
        mockMvc.perform(get("/api/admin/riders"))
                .andExpect(status().isForbidden());

        // Customer should not create riders
        Rider rider = Rider.builder().name("Test Rider").phoneNumber("0201234567").build();
        mockMvc.perform(post("/api/admin/riders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(rider)))
                .andExpect(status().isForbidden());

        // Customer should not deactivate riders
        mockMvc.perform(patch("/api/admin/riders/1/deactivate"))
                .andExpect(status().isForbidden());

        // Customer should not list active riders
        mockMvc.perform(get("/api/riders/active"))
                .andExpect(status().isForbidden());

        // Customer should not assign riders to orders
        mockMvc.perform(patch("/api/orders/1/assign-rider").param("riderId", "1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "staff", roles = {"STAFF"})
    public void testRiderEndpointsRejectStaffForAdminRiders() throws Exception {
        // Staff should not view admin riders list
        mockMvc.perform(get("/api/admin/riders"))
                .andExpect(status().isForbidden());

        // Staff should not create riders
        Rider rider = Rider.builder().name("Test Rider").phoneNumber("0201234567").build();
        mockMvc.perform(post("/api/admin/riders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(rider)))
                .andExpect(status().isForbidden());

        // Staff should not deactivate riders
        mockMvc.perform(patch("/api/admin/riders/1/deactivate"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "staff", roles = {"STAFF"})
    public void testStaffCanListActiveRidersAndAssignToReadyOrder() throws Exception {
        // Create an active rider
        Rider rider = riderRepository.save(Rider.builder()
                .name("Rider Bob")
                .phoneNumber("0241234567")
                .isActive(true)
                .build());

        // Staff can list active riders
        mockMvc.perform(get("/api/riders/active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        // Create a delivery order in READY status
        Order order = orderRepository.save(Order.builder()
                .customer(customer)
                .orderType(OrderType.DELIVERY)
                .deliveryAddress("Legon Campus")
                .status(OrderStatus.READY)
                .totalPrice(new BigDecimal("90.00"))
                .build());

        // Assign rider
        mockMvc.perform(patch("/api/orders/" + order.getId() + "/assign-rider")
                .param("riderId", rider.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rider.id", is(rider.getId().intValue())));
    }
}
