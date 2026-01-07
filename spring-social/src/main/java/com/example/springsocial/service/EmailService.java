package com.example.springsocial.service;

import java.time.LocalDate;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.example.springsocial.payload.order.OrderConfirmationRequest;
import com.example.springsocial.payload.order.OrderDetailRequest;
import com.example.springsocial.util.CurrencyFormatter;

import org.springframework.beans.factory.annotation.Value;
import java.util.Objects;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        message.setFrom("nt.6924.thuong@gmail.com");
        mailSender.send(message);
    }

    public String sendOrderConfirmation(OrderConfirmationRequest emailRequest) {
        try {
            if (Objects.isNull(emailRequest)) {
                return "Dữ liệu yêu cầu không hợp lệ!";
            }
            if (Objects.isNull(emailRequest.getOrderDetailRequests()) || emailRequest.getOrderDetailRequests().isEmpty()) {
                return "Danh sách chi tiết đơn hàng không hợp lệ!";
            }
            if (Objects.isNull(emailRequest.getUserEmail()) || emailRequest.getUserEmail().isEmpty()) {
                return "Email người nhận không hợp lệ!";
            }
            if (Objects.isNull(emailRequest.getCustomerName()) || emailRequest.getCustomerName().isEmpty()) {
                return "Tên khách hàng không hợp lệ!";
            }
            if (Objects.isNull(emailRequest.getOrderCode()) || emailRequest.getOrderCode().isEmpty()) {
                return "Mã đơn hàng không hợp lệ!";
            }

            double finalPrice = 0;
            double discountAmount = 0;
            String couponCode = emailRequest.getCouponCode() != null ? emailRequest.getCouponCode() : "";
            try {
                finalPrice = emailRequest.getFinalPrice() != null ? Double.parseDouble(emailRequest.getFinalPrice()) : 0;
            } catch (NumberFormatException e) {
                return "Số tiền cuối cùng không hợp lệ: " + emailRequest.getFinalPrice();
            }
            try {
                discountAmount = emailRequest.getDiscountAmount() != null ? Double.parseDouble(emailRequest.getDiscountAmount()) : 0;
            } catch (NumberFormatException e) {
                return "Số tiền giảm giá không hợp lệ: " + emailRequest.getDiscountAmount();
            }

            StringBuilder orderDetailsHtml = new StringBuilder();
            double totalAmount = 0;
            int totalQuantity = 0;
            orderDetailsHtml.append("<table style='width: 100%; border-collapse: collapse; margin-top: 20px;'>")
                    .append("<thead>")
                    .append("<tr style='background-color: #f8f8f8; text-align: left;'>")
                    .append("<th style='padding: 10px; border: 1px solid #ddd; text-align: center;'>Sản phẩm</th>")
                    .append("<th style='padding: 10px; border: 1px solid #ddd; text-align: center;'>Số lượng</th>")
                    .append("<th style='padding: 10px; border: 1px solid #ddd; text-align: center;'>Thành tiền</th>")
                    .append("</tr>")
                    .append("</thead>")
                    .append("<tbody>");

            for (OrderDetailRequest detail : emailRequest.getOrderDetailRequests()) {
                if (Objects.isNull(detail.getProductName()) || detail.getProductName().isEmpty()) {
                    return "Tên sản phẩm không hợp lệ!";
                }
                if (Objects.isNull(detail.getPrice()) || detail.getPrice().isEmpty()) {
                    return "Giá sản phẩm không hợp lệ!";
                }

                double price;
                try {
                    price = Double.parseDouble(detail.getPrice());
                } catch (NumberFormatException e) {
                    return "Giá sản phẩm không hợp lệ: " + detail.getPrice();
                }

                double productTotal = detail.getQuantity() * price;
                totalAmount += productTotal;
                totalQuantity += detail.getQuantity();

                orderDetailsHtml.append("<tr>")
                        .append("<td style='padding: 10px; border: 1px solid #ddd;'>")
                        .append(detail.getProductName())
                        .append("</td>")
                        .append("<td style='padding: 10px; border: 1px solid #ddd; text-align: center;'>")
                        .append(detail.getQuantity())
                        .append("</td>")
                        .append("<td style='padding: 10px; border: 1px solid #ddd; text-align: center;'>")
                        .append(CurrencyFormatter.formatAmount(String.valueOf(productTotal)))
                        .append("</td>")
                        .append("</tr>");
            }
            orderDetailsHtml.append("</tbody>")
                    .append("</table>")
                    .append("<div style='margin-top: 20px; padding: 10px; background-color: #fff8f5; border: 1px solid #f5c6cb;'>")
                    .append("<p class='total-order'><b>Tổng giá trị sản phẩm:</b> " + CurrencyFormatter.formatAmount(String.valueOf(totalAmount)) + "</p>")
                    .append("<p>(Đã bao gồm VAT)</p>")
                    .append("</div>");

            String emailContent = buildEmailContent(emailRequest, orderDetailsHtml.toString(), totalAmount, totalQuantity, finalPrice, couponCode, discountAmount);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(emailRequest.getUserEmail());
            helper.setSubject("Xác nhận đơn hàng #" + emailRequest.getOrderCode());
            helper.setText(emailContent, true);

            mailSender.send(message);

            return "Email xác nhận đã được gửi thành công!";

        } catch (MessagingException e) {
            System.err.println("Lỗi khi gửi email xác nhận: " + e.getMessage());
            return "Có lỗi xảy ra khi gửi email: Định dạng email không hợp lệ hoặc server email không phản hồi.";
        } catch (Exception e) {
            System.err.println("Lỗi khi gửi email xác nhận: " + e.getMessage());
            return "Có lỗi xảy ra khi gửi email: " + e.getMessage();
        }
    }

    private String buildEmailContent(OrderConfirmationRequest emailRequest, String orderDetailsHtml, double totalAmount, int totalQuantity, double finalPrice, String couponCode, double discountAmount) {
        LocalDate estimatedDeliveryDate = LocalDate.now().plusDays(3);

        // Tạo phần hiển thị thông tin giảm giá nếu có
        String discountInfo = "";
        if (couponCode != null && !couponCode.isEmpty() && discountAmount > 0) {
            discountInfo = "<div style='margin-top: 20px; padding: 10px; background-color: #e6f3ff; border: 1px solid #b8daff;'>" +
                           "<p><b>Mã giảm giá:</b> " + couponCode + "</p>" +
                           "<p><b>Số tiền giảm:</b> " + CurrencyFormatter.formatAmount(String.valueOf(discountAmount)) + "</p>" +
                           "<p><b>Tổng tiền sau khi giảm:</b> " + CurrencyFormatter.formatAmount(String.valueOf(finalPrice)) + "</p>" +
                           "</div>";
        }

        return "<html>" +
                "<head>" +
                "<style>" +
                "body { font-family: Arial, sans-serif; background-color: #f9f9f9; line-height: 1.6; margin: 0; padding: 20px; }" +
                ".email-container { max-width: 800px; margin: auto; background: #fff; border: 1px solid #ccc; border-radius: 5px; box-shadow: 0 1px 10px rgba(0, 0, 0, 0.1); padding: 20px; }" +
                ".header { background-color: rgb(6, 47, 231); padding: 10px; border-radius: 5px 5px 0 0; }" +
                ".header h1 { margin: 0; color: #fff; font-size: 24px; }" +
                ".content { margin-top: 20px; text-align: center; }" +
                ".order-details { margin-top: 20px; }" +
                ".info-row { display: flex; justify-content: space-between; margin-bottom: 10px; padding: 5px 0; border-bottom: 1px solid #f1f1f1; }" +
                ".info-row .label { font-weight: bold; color: #555; }" +
                ".info-row .value { text-align: right; color: #000; }" +
                ".footer { margin-top: 40px; font-size: 14px; color: #555; }" +
                ".total-order { color: #d70018; font-weight: bold; font-size: 18px; }" +
                "</style>" +
                "</head>" +
                "<body>" +
                "<div class='email-container'>" +
                "<div class='header'>" +
                "<h1 style='text-align: center;'>PNT <span style='color:#000'>Shop</span></h1>" +
                "</div>" +
                "<div class='content'>" +
                "<p style='text-align: left;'>Kính chào khách hàng <span style='color:rgb(8, 8, 8); font-weight: bold;'>" + emailRequest.getCustomerName() + "</span></p>" +
                "<p style='text-align: left;'>Đơn hàng #" + emailRequest.getOrderCode() + " quý khách đặt tại <span style='color: #007bff; font-weight: bold;'>PNTShop</span> đã được xác nhận thanh toán thành công.</p>" +
                "<div style='margin-bottom: 30px;'>" +
                "<h3 style='color: #d70018;'>THÔNG TIN KHÁCH HÀNG</h3>" +
                "<div class='info-row'><span class='label'>Người nhận: </span><span class='value'>" + emailRequest.getCustomerName() + "</span></div>" +
                "<div class='info-row'><span class='label'>Số điện thoại: </span><span class='value'>" + emailRequest.getCustomerPhone() + "</span></div>" +
                "<div class='info-row'><span class='label'>Email: </span><span class='value'>" + emailRequest.getUserEmail() + "</span></div>" +
                "<div class='info-row'><span class='label'>Địa chỉ nhận hàng: </span><span class='value'>" + emailRequest.getCustomerAddress() + "</span></div>" +
                "</div>" +
                "<h3 style='color: #d70018;'>THÔNG TIN ĐƠN HÀNG</h3>" +
                "<div class='info-row'><span class='label'>Ngày đặt hàng: </span><span class='value'>" + LocalDate.now() + "</span></div>" +
                "<div class='info-row'><span class='label'>Dự kiến giao: </span><span class='value'>" + estimatedDeliveryDate + "</span></div>" +
                "<div class='order-details'>" + orderDetailsHtml + "</div>" +
                discountInfo + // Thêm phần thông tin giảm giá
                "<div style='margin-top: 20px; padding: 10px; background-color: #e6ffe6; border: 1px solid #b8ffb8;'>" +
                "<p class='total-order'><b>Tổng tiền thanh toán:</b> " + CurrencyFormatter.formatAmount(String.valueOf(finalPrice)) + "</p>" +
                "</div>" +
                "</div>" +
                "<div class='footer' style='text-align: center;'>" +
                "<p>Chúc bạn luôn có những trải nghiệm tuyệt vời khi mua sắm tại <span style='color: #007bff; font-weight: bold;'>PNTShop</span>.</p>" +
                "<p>Tổng đài hỗ trợ miễn phí: <span style='color:#d70018;'>0702775390</span></p>" +
                "<p>Email hỗ trợ: nt.6924.thuong@gmail.com</p>" +
                "<p style='font-weight: bold;'><span style='color: #007bff; font-weight: bold;'>PNTShop</span> cảm ơn quý khách.</p>" +
                "</div>" +
                "</div>" +
                "</body>" +
                "</html>";
    }
}