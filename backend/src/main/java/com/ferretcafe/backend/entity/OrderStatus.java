package com.ferretcafe.backend.entity;

/** Estados posibles de un pedido de Ferret Café. */
public enum OrderStatus {
    PENDIENTE,
    EN_PREPARACION,
    LISTO,
    ENTREGADO,
    CANCELADO
}
