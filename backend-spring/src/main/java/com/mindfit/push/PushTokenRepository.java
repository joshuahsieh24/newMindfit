package com.mindfit.push;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PushTokenRepository extends JpaRepository<PushToken, Long> {
    
    /**
     * Find all tokens for a user
     */
    List<PushToken> findByUserId(String userId);
    
    /**
     * Find token by token string
     */
    PushToken findByToken(String token);
    
    /**
     * Find all tokens (for sending to all users)
     */
    List<PushToken> findAll();
} 