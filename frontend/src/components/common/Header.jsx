import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell } from 'lucide-react'
import useAuthStore from '../../store/authStore'

export default function Header({ title, showBack = false, showNotification = true }) {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-base-300">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          {showBack && (
            <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm btn-circle">
              <ArrowLeft size={20} />
            </button>
          )}
          <h1 className="text-lg font-bold text-neutral">{title}</h1>
        </div>

        {showNotification && (
          <button
            onClick={() => navigate('/notifications')}
            className="btn btn-ghost btn-sm btn-circle"
          >
            <Bell size={20} />
          </button>
        )}
      </div>
    </header>
  )
}
