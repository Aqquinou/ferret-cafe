package com.ferretcafe.backend.repository;

import com.ferretcafe.backend.entity.Order;
import com.ferretcafe.backend.entity.OrderDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {
    List<OrderDetail> findByOrder(Order order);
}
