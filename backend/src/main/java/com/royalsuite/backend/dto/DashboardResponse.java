package com.royalsuite.backend.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class DashboardResponse {
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private long preparingOrders;
    private long readyOrders;
    private long completedOrders;
    private Map<String, Long> salesByCategory;
    
    // Expanded analytics fields
    private Map<String, BigDecimal> dailyRevenue;
    private Map<String, Long> dailyOrderCount;
    
    private Map<String, BigDecimal> weeklyRevenue;
    private Map<String, Long> weeklyOrderCount;
    
    private Map<String, BigDecimal> monthlyRevenue;
    private Map<String, Long> monthlyOrderCount;
    
    private List<TopItemResponse> topSellingItems;
    private Map<String, Long> orderStatusBreakdown;
}
