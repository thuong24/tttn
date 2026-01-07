package com.example.springsocial.service;

import com.example.springsocial.model.User;

public interface UserService {
    User getUserById(Long id);
    User getUserByEmail(String email);
    User updateUser(User user);
}