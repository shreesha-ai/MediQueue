package com.mediqueue.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppointmentRequest {

    private Long patientId;

    private Long doctorId;

    private String appointmentDate;

    private String appointmentTime;
}