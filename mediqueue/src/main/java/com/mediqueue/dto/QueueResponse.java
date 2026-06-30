package com.mediqueue.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class QueueResponse {

    private Long queueId;

    private String queueNumber;

    private String status;

    private String doctorName;

    private String patientName;
}