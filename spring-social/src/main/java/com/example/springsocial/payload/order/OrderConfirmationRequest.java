package com.example.springsocial.payload.order;

import java.util.List;

public class OrderConfirmationRequest {
    private String userEmail;
    private String customerName;
    private String customerPhone;
    private String customerAddress;
    private String orderCode;
    private String finalPrice;
    private String couponCode;
    private String discountAmount;
    private List<OrderDetailRequest> orderDetailRequests;

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getCustomerAddress() { return customerAddress; }
    public void setCustomerAddress(String customerAddress) { this.customerAddress = customerAddress; }
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
    public String getFinalPrice() { return finalPrice; }
    public void setFinalPrice(String finalPrice) { this.finalPrice = finalPrice; }
    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    public String getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(String discountAmount) { this.discountAmount = discountAmount; }
    public List<OrderDetailRequest> getOrderDetailRequests() { return orderDetailRequests; }
    public void setOrderDetailRequests(List<OrderDetailRequest> orderDetailRequests) { this.orderDetailRequests = orderDetailRequests; }
}