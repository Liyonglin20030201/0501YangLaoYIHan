import request from './request'

const orderApi = {
  getList(params) {
    return request.get('/orders', { params })
  },

  getDetail(id) {
    return request.get(`/orders/${id}`)
  },

  create(data) {
    return request.post('/orders', data)
  },

  cancel(id, reason) {
    return request.put(`/orders/${id}/cancel`, { reason })
  },

  updateStatus(id, data) {
    return request.put(`/orders/${id}/status`, data)
  },

  pay(id, simulateFailure = false) {
    return request.post(`/orders/${id}/pay`, { simulateFailure })
  }
}

export default orderApi
