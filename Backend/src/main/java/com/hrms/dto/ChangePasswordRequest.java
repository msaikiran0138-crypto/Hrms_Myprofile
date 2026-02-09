package com.hrms.dto;

import lombok.Data;

@Data
public class ChangePasswordRequest {
    private Integer empId;
    private String currentPassword;
    private String newPassword;
}
