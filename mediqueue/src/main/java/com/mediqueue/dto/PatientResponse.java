package com.mediqueue.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class PatientResponse {

    private Long patientId;

    private String patientName;

    private Integer age;

    private String gender;

    private String phoneNumber;
}