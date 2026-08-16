package com.royalsuite.backend.dto;

import com.royalsuite.backend.entity.OrderType;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class OrderRequest {
    @NotNull(message = "Order type is required")
    private OrderType orderType;

    private String tableNumber;

    private String deliveryAddress;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private String apartmentUnit;

    private String deliveryInstructions;

    private String promoCode;

    private BigDecimal tipAmount;

    @NotEmpty(message = "Order must contain at least one item")
    private List<OrderItemRequest> items;
}
