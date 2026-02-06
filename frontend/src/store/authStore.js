import { create } from 'zustand'
import { authService } from '../services/authService'

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      set({ isLoading: false, isAuthenticated: false })
      return
    }
    try {
      const user = await authService.getMe()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  login: async (credentials) => {
    const data = await authService.login(credentials)
    set({ user: data.user, isAuthenticated: true })
    return data
  },

  logout: () => {
    authService.logout()
    set({ user: null, isAuthenticated: false })
  },

  updateUser: (userData) => {
    set({ user: { ...get().user, ...userData } })
  },
}))

export default useAuthStore
