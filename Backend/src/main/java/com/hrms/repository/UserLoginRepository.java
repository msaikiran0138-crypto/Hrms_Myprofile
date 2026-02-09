package com.hrms.repository;

import com.hrms.entity.UserLogin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserLoginRepository extends JpaRepository<UserLogin, Integer> {
    UserLogin findByEmail(String email);
    UserLogin findByEmployeeId(Integer employeeId);
}
