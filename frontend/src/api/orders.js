import client from './client'

export const ordersApi = {
  create: (items) => client.post('/orders', { items }),
  mine: () => client.get('/orders'),
  one: (id) => client.get(`/orders/${id}`),
  updateStatus: (id, status) => client.patch(`/orders/${id}/status`, { status }),
  cancel: (id) => client.post(`/orders/${id}/cancel`),
}
