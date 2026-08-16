package com.royalsuite.backend.repository;

import com.royalsuite.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findAllByOrderByCreatedAtDesc();

    @Modifying(clearAutomatically = true)
    @Transactional
    @Query("UPDATE Order o SET o.status = com.royalsuite.backend.entity.OrderStatus.CONFIRMED WHERE o.id = :id AND o.status = com.royalsuite.backend.entity.OrderStatus.PLACED")
    int confirmOrder(@Param("id") Long id);
}
