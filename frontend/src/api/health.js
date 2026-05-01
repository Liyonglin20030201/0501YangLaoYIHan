import request from './request'

const healthApi = {
  getRecords(params) {
    return request.get('/health/records', { params })
  },

  getTodayRecord() {
    return request.get('/health/records/today')
  },

  getRecordDetail(id) {
    return request.get(`/health/records/${id}`)
  },

  createRecord(data) {
    return request.post('/health/records', data)
  },

  updateRecord(id, data) {
    return request.put(`/health/records/${id}`, data)
  },

  getReminders(params) {
    return request.get('/health/reminders', { params })
  },

  createReminder(data) {
    return request.post('/health/reminders', data)
  },

  updateReminder(recordId, reminderId, data) {
    return request.put(`/health/reminders/${recordId}/${reminderId}`, data)
  },

  getStatistics(params) {
    return request.get('/health/statistics', { params })
  }
}

export default healthApi
