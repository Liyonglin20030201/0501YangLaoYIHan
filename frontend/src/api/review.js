import request from './request'

const reviewApi = {
  getList(params) {
    return request.get('/reviews', { params })
  },

  getMyReviews(params) {
    return request.get('/reviews/my', { params })
  },

  getDetail(id) {
    return request.get(`/reviews/${id}`)
  },

  create(data) {
    return request.post('/reviews', data)
  },

  update(id, data) {
    return request.put(`/reviews/${id}`, data)
  },

  delete(id) {
    return request.delete(`/reviews/${id}`)
  }
}

export default reviewApi
