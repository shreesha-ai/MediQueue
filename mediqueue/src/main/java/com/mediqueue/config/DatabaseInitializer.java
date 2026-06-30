package com.mediqueue.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.mediqueue.entity.Department;
import com.mediqueue.entity.Doctor;
import com.mediqueue.entity.Patient;
import com.mediqueue.entity.User;
import com.mediqueue.repository.DepartmentRepository;
import com.mediqueue.repository.DoctorRepository;
import com.mediqueue.repository.PatientRepository;
import com.mediqueue.repository.UserRepository;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    public DatabaseInitializer(DepartmentRepository departmentRepository,
                               DoctorRepository doctorRepository,
                               PatientRepository patientRepository,
                               UserRepository userRepository) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (departmentRepository.count() == 0) {
            // Seed Departments
            Department gen = departmentRepository.save(new Department(null, "General Medicine"));
            Department card = departmentRepository.save(new Department(null, "Cardiology"));
            Department ortho = departmentRepository.save(new Department(null, "Orthopedics"));
            Department peds = departmentRepository.save(new Department(null, "Pediatrics"));
            Department neuro = departmentRepository.save(new Department(null, "Neurology"));
            Department derm = departmentRepository.save(new Department(null, "Dermatology"));
            Department ent = departmentRepository.save(new Department(null, "ENT"));
            Department ophthal = departmentRepository.save(new Department(null, "Ophthalmology"));
            Department gyn = departmentRepository.save(new Department(null, "Gynecology"));
            Department uro = departmentRepository.save(new Department(null, "Urology"));

            // Seed Doctors
            Doctor doc1 = new Doctor();
            doc1.setDoctorName("Dr. K. Anbarasan");
            doc1.setSpecialization("General Physician");
            doc1.setDepartment(gen);
            doc1 = doctorRepository.save(doc1);

            Doctor doc2 = new Doctor();
            doc2.setDoctorName("Dr. S. Ramakrishnan");
            doc2.setSpecialization("Cardiologist");
            doc2.setDepartment(card);
            doctorRepository.save(doc2);

            Doctor doc3 = new Doctor();
            doc3.setDoctorName("Dr. Kavitha Rajendran");
            doc3.setSpecialization("Pediatrician");
            doc3.setDepartment(peds);
            doctorRepository.save(doc3);

            Doctor doc4 = new Doctor();
            doc4.setDoctorName("Dr. Meera Krishnan");
            doc4.setSpecialization("Dermatologist");
            doc4.setDepartment(derm);
            doctorRepository.save(doc4);

            Doctor doc5 = new Doctor();
            doc5.setDoctorName("Dr. Arul Selvan");
            doc5.setSpecialization("Neurologist");
            doc5.setDepartment(neuro);
            doctorRepository.save(doc5);

            Doctor doc6 = new Doctor();
            doc6.setDoctorName("Dr. Rajesh Kumar");
            doc6.setSpecialization("Orthopedician");
            doc6.setDepartment(ortho);
            doctorRepository.save(doc6);

            Doctor doc7 = new Doctor();
            doc7.setDoctorName("Dr. Yasmin Banu");
            doc7.setSpecialization("Gynecologist");
            doc7.setDepartment(gyn);
            doctorRepository.save(doc7);

            // Seed Patients
            Patient pat1 = new Patient(null, "Priya Srinivasan", 30, "Female", "9876543210");
            pat1 = patientRepository.save(pat1);

            Patient pat2 = new Patient(null, "Karthik Vignesh", 28, "Male", "8765432109");
            patientRepository.save(pat2);

            Patient pat3 = new Patient(null, "Amit Sharma", 45, "Male", "7654321098");
            patientRepository.save(pat3);

            // Seed Users
            userRepository.save(new User(null, "patient@mediqueue.com", "password", "Patient", pat1.getPatientId()));
            userRepository.save(new User(null, "doctor@mediqueue.com", "password", "Doctor", doc1.getDoctorId()));
            userRepository.save(new User(null, "admin@mediqueue.com", "password", "Admin", null));

            System.out.println("Database successfully seeded with realistic Indian hospital dataset.");
        }
    }
}
