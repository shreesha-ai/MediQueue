package com.mediqueue.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.mediqueue.entity.Appointment;
import com.mediqueue.entity.QueueEntry;
import com.mediqueue.repository.AppointmentRepository;
import com.mediqueue.repository.QueueRepository;

@Service
public class QueueService {

    private final QueueRepository queueRepository;
    private final AppointmentRepository appointmentRepository;

    public QueueService(QueueRepository queueRepository, AppointmentRepository appointmentRepository) {
        this.queueRepository = queueRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public QueueEntry saveQueueEntry(
            QueueEntry queueEntry) {

        return queueRepository.save(queueEntry);
    }

    public QueueEntry updateQueueStatus(Long id, String status) {
        QueueEntry queueEntry = queueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Queue entry not found"));
        queueEntry.setStatus(status);
        QueueEntry saved = queueRepository.save(queueEntry);

        if (queueEntry.getAppointment() != null) {
            String appStatus = "Scheduled";
            if ("ACTIVE".equalsIgnoreCase(status)) {
                appStatus = "In Progress";
            } else if ("COMPLETED".equalsIgnoreCase(status)) {
                appStatus = "Completed";
            }
            Appointment appointment = queueEntry.getAppointment();
            appointment.setStatus(appStatus);
            appointmentRepository.save(appointment);
        }

        return saved;
    }

    public List<QueueEntry> getAllQueueEntries() {

        return queueRepository.findAll();
    }
}