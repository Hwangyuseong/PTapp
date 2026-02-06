import { useNavigate } from 'react-router-dom'
import { Users, Dumbbell, CreditCard, BarChart3, LogOut } from 'lucide-react'
import Header from '../../components/common/Header'
import useAuthStore from '../../store/authStore'

export default function TrainerSettings() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const menus = [
    { icon: Users, label: '출석 체크', path: '/trainer/attendance' },
    { icon: CreditCard, label: '결제 관리', path: '/trainer/payment' },
    { icon: Dumbbell, label: '운동 종목 관리', path: '/trainer/exercises' },
    { icon: Dumbbell, label: '프로그램 템플릿', path: '/trainer/templates' },
    { icon: BarChart3, label: '통계', path: '/trainer/statistics' },
  ]

  return (
    <div>
      <Header title="관리" showBack={false} showNotification={false} />

      <div className="p-4 space-y-4">
        {/* Profile */}
        <div className="bg-white rounded-xl p-4 border border-base-300 flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
            {user?.name?.[0]}
          </div>
          <div>
            <h3 className="font-bold text-neutral">{user?.name}</h3>
            <p className="text-xs text-gray-400">트레이너</p>
          </div>
        </div>

        {/* Menu */}
        <div className="bg-white rounded-xl border border-base-300 divide-y divide-base-300">
          {menus.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 p-4 hover:bg-base-200 transition-colors"
            >
              <item.icon size={20} className="text-gray-500" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        <button onClick={handleLogout} className="btn btn-outline btn-error w-full gap-2">
          <LogOut size={18} /> 로그아웃
        </button>
      </div>
    </div>
  )
}
