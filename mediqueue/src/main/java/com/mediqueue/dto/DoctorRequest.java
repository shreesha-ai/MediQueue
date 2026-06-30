package com.mediqueue.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoctorRequest {

    private String doctorName;

    private String specialization;

    private Long departmentId;
}
