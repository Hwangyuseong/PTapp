import api from './api'
import { API } from '../constants/apiEndpoints'

export const authService = {
  async register(data) {
    const response = await api.post(API.AUTH.REGISTER, data)
    return response.data
  },

  async login(data) {
    const response = await api.post(API.AUTH.LOGIN, data)
    const { access_token, refresh_token, user } = response.data
    localStorage.setItem('access_token', access_token)
    localStorage.setItem('refresh_token', refresh_token)
    return response.data
  },

  async getMe() {
    const response = await api.get(API.AUTH.ME)
    return response.data
  },

  async updateMe(data) {
    const response = await api.put(API.AUTH.ME, data)
    return response.data
  },

  async changePassword(data) {
    const response = await api.put(API.AUTH.PASSWORD, data)
    return response.data
  },

  logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  },
}
