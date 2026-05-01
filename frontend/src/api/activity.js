import request from './request'

const activityApi = {
  getList(params) {
    return request.get('/activities', { params })
  },

  getMyActivities(params) {
    return request.get('/activities/my', { params })
  },

  getDetail(id) {
    return request.get(`/activities/${id}`)
  },

  create(data) {
    return request.post('/activities', data)
  },

  update(id, data) {
    return request.put(`/activities/${id}`, data)
  },

  delete(id) {
    return request.delete(`/activities/${id}`)
  },

  register(id) {
    return request.post(`/activities/${id}/register`)
  },

  cancelRegistration(id) {
    return request.delete(`/activities/${id}/register`)
  }
}

export default activityApi
