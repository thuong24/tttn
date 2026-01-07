package com.example.springsocial.payload.order;

import lombok.Data;
@Data
public class OrderRequest {
    private Double totalPrice;
    private OrderDTO orderDTO;
}
