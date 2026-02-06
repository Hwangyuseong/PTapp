import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Dumbbell, ClipboardList, TrendingDown, Clock, PlayCircle } from 'lucide-react'
import Header from '../../components/common/Header'
import useAuthStore from '../../store/authStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function MemberHome() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get(API.DASHBOARD.MEMBER)
      setDashboard(data)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    }
  }

  return (
    <div>
      <Header title="핏트레이너" showBack={false} />

      <div className="p-4 space-y-6">
        {/* Welcome */}
        <div className="bg-primary rounded-2xl p-5 text-white">
          <p className="text-sm opacity-80">안녕하세요!</p>
          <h2 className="text-xl font-bold mt-1">{user?.name}님</h2>
          {dashboard?.next_schedule && (
            <div className="mt-3 bg-white/20 rounded-xl p-3 flex items-center gap-3">
              <Clock size={18} />
              <div>
                <p className="text-xs opacity-80">다음 레슨</p>
                <p className="text-sm font-semibold">
                  {dashboard.next_schedule.date} {dashboard.next_schedule.start_time}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 border border-base-300">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Dumbbell size={18} />
              <span className="text-xs text-gray-500">남은 PT</span>
            </div>
            <p className="text-2xl font-bold">{dashboard?.remaining_sessions ?? '-'}회</p>
            <p className="text-xs text-gray-400 mt-1">
              전체 {dashboard?.total_sessions ?? '-'}회 중 {dashboard?.current_session ?? 0}회차
            </p>
          </div>

          <div className="bg-white rounded-xl p-4 border border-base-300">
            <div className="flex items-center gap-2 text-accent mb-2">
              <ClipboardList size={18} />
              <span className="text-xs text-gray-500">미완료 숙제</span>
            </div>
            <p className="text-2xl font-bold">{dashboard?.pending_assignments ?? 0}개</p>
          </div>

          <div className="bg-white rounded-xl p-4 border border-base-300">
            <div className="flex items-center gap-2 text-secondary mb-2">
              <Calendar size={18} />
              <span className="text-xs text-gray-500">등록일</span>
            </div>
            <p className="text-sm font-bold">{dashboard?.registered_at ?? '-'}</p>
          </div>

          <div className="bg-white rounded-xl p-4 border border-base-300">
            <div className="flex items-center gap-2 text-warning mb-2">
              <TrendingDown size={18} />
              <span className="text-xs text-gray-500">회원권 만료</span>
            </div>
            <p className="text-sm font-bold">{dashboard?.membership_end_date ?? '-'}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">바로가기</h3>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: Dumbbell, label: '운동', path: '/workout' },
              { icon: Calendar, label: '예약', path: '/schedule' },
              { icon: ClipboardList, label: '숙제', path: '/assignments' },
              { icon: PlayCircle, label: '영상', path: '/lesson-videos' },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-base-300 hover:border-primary transition-colors"
              >
                <item.icon size={24} className="text-primary" />
                <span className="text-xs font-medium text-gray-600">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
