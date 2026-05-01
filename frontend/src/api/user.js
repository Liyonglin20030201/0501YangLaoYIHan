import request from './request'

const userApi = {
  login(data) {
    return request.post('/users/login', data)
  },

  register(data) {
    return request.post('/users/register', data)
  },

  getProfile() {
    return request.get('/users/profile')
  },

  updateProfile(data) {
    return request.put('/users/profile', data)
  },

  updatePassword(data) {
    return request.put('/users/password', data)
  }
}

export default userApi
