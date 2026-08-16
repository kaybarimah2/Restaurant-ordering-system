package com.royalsuite.backend.controller;

import com.royalsuite.backend.dto.OrderItemRequest;
import com.royalsuite.backend.dto.OrderRequest;
import com.royalsuite.backend.entity.*;
import com.royalsuite.backend.repository.MenuItemRepository;
import com.royalsuite.backend.repository.OrderItemRepository;
import com.royalsuite.backend.repository.OrderRepository;
import com.royalsuite.backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.royalsuite.backend.repository.RiderRepository riderRepository;

    @PostMapping
    @Transactional
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> placeOrder(@Valid @RequestBody OrderRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User customer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Logged in customer not found."));

        // Validate orderType fields
        if (request.getOrderType() == OrderType.DELIVERY && 
            (request.getDeliveryAddress() == null || request.getDeliveryAddress().trim().isEmpty())) {
            return ResponseEntity.badRequest().body("Delivery address is required for delivery orders.");
        }
        if (request.getOrderType() == OrderType.DINE_IN && 
            (request.getTableNumber() == null || request.getTableNumber().trim().isEmpty())) {
            return ResponseEntity.badRequest().body("Table number is required for dine-in orders.");
        }

        BigDecimal itemTotal = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        // Pricing details
        BigDecimal serviceFee = new BigDecimal("5.00");
        BigDecimal deliveryFee = request.getOrderType() == OrderType.DELIVERY ? new BigDecimal("15.00") : BigDecimal.ZERO;
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal deliveryDiscount = BigDecimal.ZERO;
        BigDecimal tipAmount = request.getTipAmount() != null ? request.getTipAmount() : BigDecimal.ZERO;

        // Verify items first to compute itemTotal
        for (OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + itemReq.getMenuItemId()));

            if (!menuItem.getIsAvailable()) {
                throw new RuntimeException("Menu item " + menuItem.getName() + " is currently unavailable.");
            }

            BigDecimal itemSubtotal = menuItem.getPrice().multiply(new BigDecimal(itemReq.getQuantity()));
            itemTotal = itemTotal.add(itemSubtotal);
        }

        // Apply promo code logic
        String promo = request.getPromoCode();
        if (promo != null && !promo.trim().isEmpty()) {
            promo = promo.trim().toUpperCase();
            if (promo.equals("ROYAL10")) {
                discountAmount = itemTotal.multiply(new BigDecimal("0.10")).setScale(2, java.math.RoundingMode.HALF_UP);
            } else if (promo.equals("FREEDELIVERY") && request.getOrderType() == OrderType.DELIVERY) {
                deliveryDiscount = deliveryFee;
            }
        }

        BigDecimal grandTotal = itemTotal.subtract(discountAmount)
                .add(serviceFee)
                .add(deliveryFee)
                .subtract(deliveryDiscount)
                .add(tipAmount);

        Order order = Order.builder()
                .customer(customer)
                .orderType(request.getOrderType())
                .tableNumber(request.getOrderType() == OrderType.DINE_IN ? request.getTableNumber() : null)
                .deliveryAddress(request.getOrderType() == OrderType.DELIVERY ? request.getDeliveryAddress() : null)
                .latitude(request.getOrderType() == OrderType.DELIVERY ? request.getLatitude() : null)
                .longitude(request.getOrderType() == OrderType.DELIVERY ? request.getLongitude() : null)
                .apartmentUnit(request.getOrderType() == OrderType.DELIVERY ? request.getApartmentUnit() : null)
                .deliveryInstructions(request.getOrderType() == OrderType.DELIVERY ? request.getDeliveryInstructions() : null)
                .promoCode(promo != null && !promo.isEmpty() ? promo : null)
                .discountAmount(discountAmount)
                .serviceFee(serviceFee)
                .deliveryFee(deliveryFee)
                .deliveryDiscount(deliveryDiscount)
                .tipAmount(tipAmount)
                .status(OrderStatus.PLACED)
                .totalPrice(grandTotal)
                .build();

        Order savedOrder = orderRepository.save(order);

        for (OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + itemReq.getMenuItemId()));

            BigDecimal itemSubtotal = menuItem.getPrice().multiply(new BigDecimal(itemReq.getQuantity()));

            OrderItem orderItem = OrderItem.builder()
                    .order(savedOrder)
                    .menuItem(menuItem)
                    .itemNameSnapshot(menuItem.getName())
                    .itemPriceSnapshot(menuItem.getPrice())
                    .quantity(itemReq.getQuantity())
                    .subtotal(itemSubtotal)
                    .build();

            orderItems.add(orderItem);
        }

        orderItemRepository.saveAll(orderItems);
        savedOrder.setOrderItems(orderItems);
        orderRepository.save(savedOrder);

        return ResponseEntity.ok(savedOrder);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<Order>> getMyOrders() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User customer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Logged in customer not found."));

        return ResponseEntity.ok(orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<Order>> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        // Server-side enforcement: withhold items for PLACED orders
        for (Order order : orders) {
            if (order.getStatus() == OrderStatus.PLACED) {
                order.setOrderItems(null);
            }
        }
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        // Server-side enforcement: withhold items for PLACED orders
        if (order.getStatus() == OrderStatus.PLACED) {
            order.setOrderItems(null);
        }
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<?> confirmOrder(@PathVariable Long id) {
        // Concurrency-safe atomic conditional transition (checks where status = 'PLACED')
        int updatedRows = orderRepository.confirmOrder(id);
        
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        if (updatedRows == 0) {
            // Check if it was already confirmed or progressed
            if (order.getStatus() != OrderStatus.PLACED) {
                // Return the updated order (it was already confirmed by someone else)
                return ResponseEntity.ok(order);
            } else {
                return ResponseEntity.badRequest().body("Failed to confirm order. Incompatible order status.");
            }
        }
        
        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        Order updatedOrder = orderRepository.save(order);

        // If status is CANCELLED, return cancellation suggestions
        if (status == OrderStatus.CANCELLED) {
            List<Long> categoryIds = updatedOrder.getOrderItems().stream()
                    .map(oi -> oi.getMenuItem() != null ? oi.getMenuItem().getCategory().getId() : null)
                    .filter(java.util.Objects::nonNull)
                    .distinct()
                    .collect(Collectors.toList());

            List<MenuItem> suggestions = new ArrayList<>();
            for (Long catId : categoryIds) {
                suggestions.addAll(menuItemRepository.findByCategoryIdAndIsAvailableTrue(catId));
            }

            Map<String, Object> response = new HashMap<>();
            response.put("order", updatedOrder);
            response.put("suggestions", suggestions);
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.ok(updatedOrder);
    }

    @PatchMapping("/{id}/assign-rider")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<?> assignRider(@PathVariable Long id, @RequestParam Long riderId) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        if (order.getOrderType() != OrderType.DELIVERY) {
            return ResponseEntity.badRequest().body("Rider can only be assigned to delivery orders.");
        }

        if (order.getStatus() != OrderStatus.READY) {
            return ResponseEntity.badRequest().body("Rider can only be assigned when the order is READY.");
        }

        Rider rider = riderRepository.findById(riderId)
                .orElseThrow(() -> new RuntimeException("Rider not found with id: " + riderId));

        if (!rider.getIsActive()) {
            return ResponseEntity.badRequest().body("Cannot assign an inactive rider.");
        }

        order.setRider(rider);
        order.setUpdatedAt(LocalDateTime.now());
        Order updatedOrder = orderRepository.save(order);

        return ResponseEntity.ok(updatedOrder);
    }
}
