package com.hrms.service;

import com.hrms.entity.Employee;
import com.hrms.repository.EmployeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;

@Service
public class SettingsServiceImpl implements SettingsService {

    private final EmployeeRepository employeeRepo;

    public SettingsServiceImpl(EmployeeRepository employeeRepo) {
        this.employeeRepo = employeeRepo;
    }

    @Override
    public Employee getProfile(Integer empId) {
        return employeeRepo.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    @Override
    public Employee updateProfile(Integer empId, Employee data) {
        Employee emp = getProfile(empId);

        emp.setName(data.getName());
        emp.setEmail(data.getEmail());
        emp.setPhone(data.getPhone());
        emp.setDesignation(data.getDesignation());
        emp.setDepartment(data.getDepartment());

        return employeeRepo.save(emp);
    }

    @Override
    public String updatePhoto(Integer empId, MultipartFile file) throws Exception {

        String uploadDir = "C:/hrms_uploads/";
        File folder = new File(uploadDir);
        if (!folder.exists()) folder.mkdirs();

        String fileName = empId + ".jpg";
        File dest = new File(uploadDir + fileName);

        file.transferTo(dest);

        Employee emp = getProfile(empId);
        emp.setPhotoUrl(uploadDir + fileName);

        employeeRepo.save(emp);

        return emp.getPhotoUrl();
    }
}
