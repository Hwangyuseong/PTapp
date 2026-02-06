import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Calendar, ClipboardCheck, ClipboardList, AlertTriangle, DollarSign } from 'lucide-react'
import Header from '../../components/common/Header'
import useAuthStore from '../../store/authStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function TrainerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get(API.DASHBOARD.TRAINER)
      setDashboard(data)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    }
  }

  const stats = [
    {
      icon: Users,
      label: '전체 회원',
      value: dashboard?.total_members ?? 0,
      unit: '명',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      icon: Calendar,
      label: '오늘 일정',
      value: dashboard?.today_schedules ?? 0,
      unit: '건',
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      icon: ClipboardCheck,
      label: '오늘 출석',
      value: dashboard?.today_attendance ?? 0,
      unit: '명',
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      icon: ClipboardList,
      label: '피드백 대기',
      value: dashboard?.pending_reviews ?? 0,
      unit: '건',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      icon: AlertTriangle,
      label: '만료 예정',
      value: dashboard?.expiring_memberships ?? 0,
      unit: '건',
      color: 'text-error',
      bgColor: 'bg-error/10',
    },
  ]

  return (
    <div>
      <Header title="핏트레이너" showBack={false} />

      <div className="p-4 space-y-6">
        {/* Welcome */}
        <div className="bg-primary rounded-2xl p-5 text-white">
          <p className="text-sm opacity-80">트레이너</p>
          <h2 className="text-xl font-bold mt-1">{user?.name}님, 오늘도 화이팅!</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-4 border border-base-300">
              <div className={`flex items-center gap-2 mb-2`}>
                <div className={`w-8 h-8 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon size={16} className={stat.color} />
                </div>
                <span className="text-xs text-gray-500">{stat.label}</span>
              </div>
              <p className="text-2xl font-bold">
                {stat.value}
                <span className="text-sm font-normal text-gray-400 ml-1">{stat.unit}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">빠른 실행</h3>
          <div className="space-y-2">
            {[
              { label: '출석 체크', path: '/trainer/attendance', color: 'btn-primary' },
              { label: '숙제 관리', path: '/trainer/assignments', color: 'btn-secondary' },
              { label: '레슨 영상 업로드', path: '/trainer/lesson-videos', color: 'btn-accent' },
              { label: '일정 관리', path: '/trainer/schedule', color: 'btn-info' },
            ].map((action) => (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                className={`btn ${action.color} btn-outline w-full justify-start`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
