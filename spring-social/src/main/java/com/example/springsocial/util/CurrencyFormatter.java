package com.example.springsocial.util;

import java.text.DecimalFormat;

public class CurrencyFormatter {
    public static String formatAmount(String amount) {
        try {
            double value = Double.parseDouble(amount);
            DecimalFormat formatter = new DecimalFormat("#,### VNĐ");
            return formatter.format(value);
        } catch (NumberFormatException e) {
            return "0 VNĐ";
        }
    }
}