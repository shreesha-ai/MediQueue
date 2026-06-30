package com.mediqueue.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mediqueue.entity.Department;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
}