package com.example.aigateway.apikey;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {
    Optional<ApiKey> findByKeyHash(String keyHash);
    List<ApiKey> findByUserIdAndStatus(Long userId, String status);
    List<ApiKey> findByUserId(Long userId);

    @Query("SELECT a FROM ApiKey a WHERE a.keyPrefix = :prefix AND a.status = :status")
    List<ApiKey> findByKeyPrefixAndStatus(@Param("prefix") String prefix, @Param("status") String status);
}
