import { create } from 'zustand'

const useUiStore = create((set) => ({
  isLoading: false,
  toast: null,

  setLoading: (isLoading) => set({ isLoading }),

  showToast: (message, type = 'info') => {
    set({ toast: { message, type } })
    setTimeout(() => set({ toast: null }), 3000)
  },

  hideToast: () => set({ toast: null }),
}))

export default useUiStore
