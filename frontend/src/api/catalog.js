import client from './client'

export const catalogApi = {
  products: (params = {}) => client.get('/products', { params }),
  product: (id) => client.get(`/products/${id}`),
  createProduct: (data) => client.post('/products', data),
  updateProduct: (id, data) => client.put(`/products/${id}`, data),
  deleteProduct: (id) => client.delete(`/products/${id}`),

  categories: () => client.get('/categories'),
  category: (id) => client.get(`/categories/${id}`),
  createCategory: (data) => client.post('/categories', data),
  updateCategory: (id, data) => client.put(`/categories/${id}`, data),
  deleteCategory: (id) => client.delete(`/categories/${id}`),
}
