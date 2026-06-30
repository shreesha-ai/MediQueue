package com.mediqueue.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.mediqueue.dto.AppointmentRequest;
import com.mediqueue.entity.Appointment;
import com.mediqueue.entity.Doctor;
import com.mediqueue.entity.Patient;
import com.mediqueue.entity.QueueEntry;
import com.mediqueue.repository.AppointmentRepository;
import com.mediqueue.repository.DoctorRepository;
import com.mediqueue.repository.PatientRepository;
import com.mediqueue.repository.QueueRepository;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final QueueRepository queueRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            QueueRepository queueRepository) {

        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.queueRepository = queueRepository;
    }

    public Appointment saveAppointment(
            Appointment appointment) {

        return appointmentRepository.save(appointment);
    }

    public Appointment createAppointment(AppointmentRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setStatus("Scheduled");

        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Auto-create queue entry
        QueueEntry queueEntry = new QueueEntry();
        String queueNumber = "Q-" + (int)(100 + Math.random() * 900);
        queueEntry.setQueueNumber(queueNumber);
        queueEntry.setStatus("WAITING");
        queueEntry.setAppointment(savedAppointment);
        queueRepository.save(queueEntry);

        return savedAppointment;
    }

    public Appointment updateAppointmentStatus(Long id, String status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        appointment.setStatus(status);
        return appointmentRepository.save(appointment);
    }

    public List<Appointment> getAllAppointments() {

        return appointmentRepository.findAll();
    }
}