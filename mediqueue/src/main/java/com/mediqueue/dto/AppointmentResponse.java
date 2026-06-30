package com.mediqueue.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AppointmentResponse {

    private Long appointmentId;

    private String patientName;

    private String doctorName;

    private String appointmentDate;

    private String appointmentTime;

    private String status;
}