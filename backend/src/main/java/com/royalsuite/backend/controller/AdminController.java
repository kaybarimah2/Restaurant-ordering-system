package com.royalsuite.backend.controller;

import com.royalsuite.backend.dto.DashboardResponse;
import com.royalsuite.backend.entity.Order;
import com.royalsuite.backend.entity.OrderItem;
import com.royalsuite.backend.entity.OrderStatus;
import com.royalsuite.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardResponse> getDashboardData() {
        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        long pending = 0;
        long preparing = 0;
        long ready = 0;
        long completed = 0;

        Map<String, Long> salesByCategory = new HashMap<>();

        // Groupings
        java.time.format.DateTimeFormatter dailyFormatter = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd");
        java.time.format.DateTimeFormatter monthlyFormatter = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM");
        
        Map<String, BigDecimal> dailyRevenue = new java.util.TreeMap<>();
        Map<String, Long> dailyOrderCount = new java.util.TreeMap<>();
        Map<String, BigDecimal> weeklyRevenue = new java.util.TreeMap<>();
        Map<String, Long> weeklyOrderCount = new java.util.TreeMap<>();
        Map<String, BigDecimal> monthlyRevenue = new java.util.TreeMap<>();
        Map<String, Long> monthlyOrderCount = new java.util.TreeMap<>();
        
        Map<String, Long> statusBreakdown = new HashMap<>();
        Map<String, com.royalsuite.backend.dto.TopItemResponse> topItemsMap = new HashMap<>();

        for (Order order : orders) {
            java.time.LocalDateTime ldt = order.getCreatedAt() != null ? order.getCreatedAt() : java.time.LocalDateTime.now();
            
            String dayKey = ldt.format(dailyFormatter);
            
            // Start of week (Monday)
            java.time.LocalDateTime startOfWeek = ldt.with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
            String weekKey = startOfWeek.format(dailyFormatter); // format week as date string of Monday
            
            String monthKey = ldt.format(monthlyFormatter);
            
            BigDecimal orderTotal = order.getTotalPrice() != null ? order.getTotalPrice() : BigDecimal.ZERO;
            boolean isCompleted = order.getStatus() == OrderStatus.COMPLETED;
            
            // Status breakdown count
            String statusStr = order.getStatus().name();
            statusBreakdown.put(statusStr, statusBreakdown.getOrDefault(statusStr, 0L) + 1);
            
            if (isCompleted) {
                totalRevenue = totalRevenue.add(orderTotal);
            }

            switch (order.getStatus()) {
                case PLACED -> pending++;
                case PREPARING -> preparing++;
                case READY -> ready++;
                case COMPLETED -> completed++;
            }

            // Daily groupings
            dailyOrderCount.put(dayKey, dailyOrderCount.getOrDefault(dayKey, 0L) + 1);
            if (isCompleted) {
                dailyRevenue.put(dayKey, dailyRevenue.getOrDefault(dayKey, BigDecimal.ZERO).add(orderTotal));
            } else {
                dailyRevenue.putIfAbsent(dayKey, BigDecimal.ZERO);
            }
            
            // Weekly groupings
            weeklyOrderCount.put(weekKey, weeklyOrderCount.getOrDefault(weekKey, 0L) + 1);
            if (isCompleted) {
                weeklyRevenue.put(weekKey, weeklyRevenue.getOrDefault(weekKey, BigDecimal.ZERO).add(orderTotal));
            } else {
                weeklyRevenue.putIfAbsent(weekKey, BigDecimal.ZERO);
            }
            
            // Monthly groupings
            monthlyOrderCount.put(monthKey, monthlyOrderCount.getOrDefault(monthKey, 0L) + 1);
            if (isCompleted) {
                monthlyRevenue.put(monthKey, monthlyRevenue.getOrDefault(monthKey, BigDecimal.ZERO).add(orderTotal));
            } else {
                monthlyRevenue.putIfAbsent(monthKey, BigDecimal.ZERO);
            }

            if (order.getOrderItems() != null) {
                for (OrderItem item : order.getOrderItems()) {
                    if (item.getMenuItem() != null && item.getMenuItem().getCategory() != null) {
                        String catName = item.getMenuItem().getCategory().getName();
                        salesByCategory.put(catName, salesByCategory.getOrDefault(catName, 0L) + item.getQuantity());
                    }
                    
                    String itemName = item.getItemNameSnapshot();
                    long qty = item.getQuantity();
                    BigDecimal itemSubtotal = item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO;
                    
                    com.royalsuite.backend.dto.TopItemResponse topItem = topItemsMap.get(itemName);
                    if (topItem == null) {
                        topItem = new com.royalsuite.backend.dto.TopItemResponse(itemName, 0L, BigDecimal.ZERO);
                        topItemsMap.put(itemName, topItem);
                    }
                    topItem.setQuantitySold(topItem.getQuantitySold() + qty);
                    if (isCompleted) {
                        topItem.setTotalRevenue(topItem.getTotalRevenue().add(itemSubtotal));
                    }
                }
            }
        }

        // Sort top items by quantity sold descending
        List<com.royalsuite.backend.dto.TopItemResponse> topSellingItems = new java.util.ArrayList<>(topItemsMap.values());
        topSellingItems.sort((a, b) -> Long.compare(b.getQuantitySold(), a.getQuantitySold()));
        if (topSellingItems.size() > 10) {
            topSellingItems = topSellingItems.subList(0, 10);
        }

        DashboardResponse response = DashboardResponse.builder()
                .totalOrders(totalOrders)
                .totalRevenue(totalRevenue)
                .pendingOrders(pending)
                .preparingOrders(preparing)
                .readyOrders(ready)
                .completedOrders(completed)
                .salesByCategory(salesByCategory)
                .dailyRevenue(dailyRevenue)
                .dailyOrderCount(dailyOrderCount)
                .weeklyRevenue(weeklyRevenue)
                .weeklyOrderCount(weeklyOrderCount)
                .monthlyRevenue(monthlyRevenue)
                .monthlyOrderCount(monthlyOrderCount)
                .topSellingItems(topSellingItems)
                .orderStatusBreakdown(statusBreakdown)
                .build();

        return ResponseEntity.ok(response);
    }

    @Autowired
    private com.royalsuite.backend.repository.UserRepository userRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PostMapping("/staff/create")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createStaffAccount(@jakarta.validation.Valid @RequestBody com.royalsuite.backend.dto.RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }

        com.royalsuite.backend.entity.User user = com.royalsuite.backend.entity.User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(com.royalsuite.backend.entity.Role.STAFF) // Enforce STAFF role
                .build();

        userRepository.save(user);
        return ResponseEntity.ok("Staff account created successfully");
    }
}
