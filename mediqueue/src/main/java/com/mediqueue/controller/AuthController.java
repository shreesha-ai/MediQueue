package com.mediqueue.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mediqueue.entity.Department;
import com.mediqueue.entity.Doctor;
import com.mediqueue.entity.Patient;
import com.mediqueue.entity.User;
import com.mediqueue.repository.DepartmentRepository;
import com.mediqueue.repository.DoctorRepository;
import com.mediqueue.repository.PatientRepository;
import com.mediqueue.service.UserService;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class AuthController {

    private final UserService userService;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;

    public AuthController(UserService userService,
                          PatientRepository patientRepository,
                          DoctorRepository doctorRepository,
                          DepartmentRepository departmentRepository) {
        this.userService = userService;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if (username == null || password == null) {
            throw new RuntimeException("Username and password are required.");
        }

        Optional<User> userOpt = userService.findByUsername(username);
        if (userOpt.isEmpty() || !userOpt.get().getPassword().equals(password)) {
            throw new RuntimeException("Invalid username or password.");
        }

        User user = userOpt.get();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("username", user.getUsername());
        response.put("role", user.getRole());
        
        String name = "";
        Long id = user.getUserId();

        if ("Patient".equalsIgnoreCase(user.getRole())) {
            if (user.getEntityId() != null) {
                Optional<Patient> p = patientRepository.findById(user.getEntityId());
                if (p.isPresent()) {
                    name = p.get().getPatientName();
                    id = p.get().getPatientId();
                }
            }
        } else if ("Doctor".equalsIgnoreCase(user.getRole())) {
            if (user.getEntityId() != null) {
                Optional<Doctor> d = doctorRepository.findById(user.getEntityId());
                if (d.isPresent()) {
                    name = d.get().getDoctorName();
                    id = d.get().getDoctorId();
                }
            }
        } else {
            name = "Super Admin";
        }

        response.put("name", name);
        response.put("id", id);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> request) {
        String username = String.valueOf(request.get("username"));
        String password = String.valueOf(request.get("password"));
        String role = String.valueOf(request.get("role"));
        String name = String.valueOf(request.get("name"));

        if (userService.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists.");
        }

        Long entityId = null;

        if ("Patient".equalsIgnoreCase(role)) {
            Patient patient = new Patient();
            patient.setPatientName(name);
            patient.setAge(Integer.parseInt(String.valueOf(request.get("age"))));
            patient.setGender(String.valueOf(request.get("gender")));
            patient.setPhoneNumber(String.valueOf(request.get("phoneNumber")));
            Patient savedPatient = patientRepository.save(patient);
            entityId = savedPatient.getPatientId();
        } else if ("Doctor".equalsIgnoreCase(role)) {
            Doctor doctor = new Doctor();
            doctor.setDoctorName(name);
            doctor.setSpecialization(String.valueOf(request.get("specialization")));
            
            Long departmentId = Long.parseLong(String.valueOf(request.get("departmentId")));
            Department department = departmentRepository.findById(departmentId)
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            doctor.setDepartment(department);
            
            Doctor savedDoctor = doctorRepository.save(doctor);
            entityId = savedDoctor.getDoctorId();
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(password);
        user.setRole(role);
        user.setEntityId(entityId);
        User savedUser = userService.saveUser(user);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        
        Map<String, Object> userMap = new HashMap<>();
        userMap.put("username", savedUser.getUsername());
        userMap.put("role", savedUser.getRole());
        userMap.put("id", entityId != null ? entityId : savedUser.getUserId());
        userMap.put("name", name);
        
        response.put("user", userMap);

        return ResponseEntity.ok(response);
    }
}
