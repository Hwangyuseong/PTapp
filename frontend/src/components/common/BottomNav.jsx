import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Dumbbell, Calendar, ClipboardList, User } from 'lucide-react'
import useAuthStore from '../../store/authStore'

const memberTabs = [
  { path: '/', icon: Home, label: '홈' },
  { path: '/workout', icon: Dumbbell, label: '운동' },
  { path: '/schedule', icon: Calendar, label: '일정' },
  { path: '/assignments', icon: ClipboardList, label: '숙제' },
  { path: '/profile', icon: User, label: '내정보' },
]

const trainerTabs = [
  { path: '/trainer', icon: Home, label: '대시보드' },
  { path: '/trainer/members', icon: User, label: '회원' },
  { path: '/trainer/schedule', icon: Calendar, label: '일정' },
  { path: '/trainer/assignments', icon: ClipboardList, label: '숙제' },
  { path: '/trainer/settings', icon: Dumbbell, label: '관리' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuthStore()

  const tabs = user?.role === 'trainer' ? trainerTabs : memberTabs

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-base-300 z-50">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = location.pathname === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-1 py-1 px-3 transition-colors ${
                isActive ? 'text-primary' : 'text-gray-400'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
