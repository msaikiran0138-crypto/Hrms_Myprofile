package com.hrms.controller;

import com.hrms.dto.LoginRequest;
import com.hrms.dto.LoginResponse;
import com.hrms.dto.ChangePasswordRequest;
import com.hrms.service.AuthenticationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    @Autowired
    private AuthenticationService authService;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        return authService.login(req.getEmail(), req.getPassword());
    }

    @PostMapping("/change-password")
    public String changePassword(@RequestBody ChangePasswordRequest req) {
        authService.changePassword(req.getEmpId(), req.getCurrentPassword(), req.getNewPassword());
        return "Password updated successfully!";
    }
}
