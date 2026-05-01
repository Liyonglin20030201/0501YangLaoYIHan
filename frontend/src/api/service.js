import request from './request'

const serviceApi = {
  getList(params) {
    return request.get('/services', { params })
  },

  getDetail(id) {
    return request.get(`/services/${id}`)
  },

  create(data) {
    return request.post('/services', data)
  },

  update(id, data) {
    return request.put(`/services/${id}`, data)
  },

  delete(id) {
    return request.delete(`/services/${id}`)
  }
}

export default serviceApi
