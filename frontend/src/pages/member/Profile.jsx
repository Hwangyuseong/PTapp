import { useNavigate } from 'react-router-dom'
import { User, LogOut, Settings, Bell, Shield } from 'lucide-react'
import Header from '../../components/common/Header'
import useAuthStore from '../../store/authStore'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div>
      <Header title="내 정보" showBack={false} showNotification={false} />

      <div className="p-4 space-y-4">
        {/* Profile Card */}
        <div className="bg-white rounded-xl p-5 border border-base-300 flex items-center gap-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={28} className="text-primary" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <p className="text-xs text-gray-400 mt-1">
              {user?.role === 'trainer' ? '트레이너' : '회원'}
            </p>
          </div>
        </div>

        {/* Menu */}
        <div className="bg-white rounded-xl border border-base-300 divide-y divide-base-300">
          {[
            { icon: User, label: '프로필 수정', path: '/profile/edit' },
            { icon: Bell, label: '알림 설정', path: '/profile/notifications' },
            { icon: Shield, label: '비밀번호 변경', path: '/profile/password' },
            { icon: Settings, label: '설정', path: '/profile/settings' },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 p-4 hover:bg-base-200 transition-colors"
            >
              <item.icon size={20} className="text-gray-500" />
              <span className="text-sm font-medium text-neutral">{item.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-outline btn-error w-full gap-2"
        >
          <LogOut size={18} /> 로그아웃
        </button>
      </div>
    </div>
  )
}
