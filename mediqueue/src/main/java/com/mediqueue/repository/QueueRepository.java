package com.mediqueue.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mediqueue.entity.QueueEntry;

public interface QueueRepository extends JpaRepository<QueueEntry, Long> {

}