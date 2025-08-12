package com.mindfit.repository;

import com.mindfit.model.Run;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface RunRepository extends JpaRepository<Run, UUID> {
    // Basic CRUD operations provided by JpaRepository
} 