package com.hrms.service;

import com.hrms.dto.LoginResponse;
import com.hrms.entity.Employee;
import com.hrms.entity.UserLogin;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.UserLoginRepository;
import com.hrms.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthenticationService {

    private final UserLoginRepository userRepo;
    private final EmployeeRepository empRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthenticationService(UserLoginRepository userRepo,
                                 EmployeeRepository empRepo,
                                 PasswordEncoder passwordEncoder,
                                 JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.empRepo = empRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public LoginResponse login(String email, String password) {

        UserLogin login = userRepo.findByEmail(email);
        if (login == null)
            throw new RuntimeException("Invalid email");

        if (!passwordEncoder.matches(password, login.getPassword()))
            throw new RuntimeException("Invalid password");

        Employee emp = empRepo.findById(login.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        String token = jwtUtil.generateToken(email);

        return new LoginResponse(token, emp.getId(), email, emp.getName());
    }

    public void changePassword(Integer empId, String currentPassword, String newPassword) {

        UserLogin login = userRepo.findByEmployeeId(empId);
        if (login == null)
            throw new RuntimeException("User not found");

        if (!passwordEncoder.matches(currentPassword, login.getPassword()))
            throw new RuntimeException("Current password incorrect");

        login.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(login);
    }
}
