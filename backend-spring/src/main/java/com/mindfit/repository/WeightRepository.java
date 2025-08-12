package com.mindfit.repository;

import com.mindfit.model.Weight;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WeightRepository extends JpaRepository<Weight, Long> {
    List<Weight> findByUserIdOrderByTakenAtDesc(String userId);
    Optional<Weight> findFirstByUserIdOrderByTakenAtDesc(String userId);
} 