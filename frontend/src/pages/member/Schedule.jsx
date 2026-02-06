import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Clock, Check } from 'lucide-react'
import Header from '../../components/common/Header'
import useAuthStore from '../../store/authStore'
import useUiStore from '../../store/uiStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'
import { format, addDays, startOfWeek, isSameDay } from 'date-fns'
import { ko } from 'date-fns/locale'

export default function MemberSchedule() {
  const { user } = useAuthStore()
  const { showToast } = useUiStore()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [availableSlots, setAvailableSlots] = useState([])
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(false)

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => {
    fetchSchedules()
    fetchSlots()
  }, [selectedDate])

  const fetchSchedules = async () => {
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const { data } = await api.get(API.SCHEDULES.LIST, {
        params: { start_date: dateStr, end_date: dateStr },
      })
      setSchedules(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchSlots = async () => {
    try {
      // This would need the trainer_id - for now pass a placeholder
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const { data } = await api.get(API.SCHEDULES.AVAILABLE_SLOTS, {
        params: { trainer_id: 'trainer-id', target_date: dateStr },
      })
      setAvailableSlots(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleBookSlot = async (slot) => {
    if (!slot.is_available) return
    setLoading(true)
    try {
      await api.post(API.SCHEDULES.LIST, {
        member_id: 'current-member-id',
        schedule_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: slot.start_time,
        end_time: slot.end_time,
        type: 'pt',
      })
      showToast('예약이 완료되었습니다!', 'success')
      fetchSchedules()
      fetchSlots()
    } catch (err) {
      showToast(err.response?.data?.detail || '예약에 실패했습니다', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Header title="일정/예약" showBack={false} />

      <div className="p-4 space-y-4">
        {/* Week Calendar */}
        <div className="bg-white rounded-xl p-4 border border-base-300">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold">
              {format(selectedDate, 'yyyy년 M월', { locale: ko })}
            </h3>
            <CalendarIcon size={18} className="text-gray-400" />
          </div>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => {
              const isSelected = isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-primary text-white'
                      : isToday
                      ? 'bg-primary/10'
                      : 'hover:bg-base-200'
                  }`}
                >
                  <span className="text-xs">{format(day, 'EEE', { locale: ko })}</span>
                  <span className="text-lg font-bold">{format(day, 'd')}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Today's Schedules */}
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">
            {format(selectedDate, 'M월 d일 (EEE)', { locale: ko })} 일정
          </h3>
          {schedules.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">예약된 일정이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-xl p-4 border border-base-300 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Clock size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">
                      {s.start_time} - {s.end_time}
                    </p>
                    <p className="text-xs text-gray-400">{s.type === 'pt' ? 'PT' : s.type}</p>
                  </div>
                  <span className={`badge ml-auto ${
                    s.status === 'scheduled' ? 'badge-primary' :
                    s.status === 'completed' ? 'badge-success' :
                    'badge-ghost'
                  } badge-sm`}>
                    {s.status === 'scheduled' ? '예약' : s.status === 'completed' ? '완료' : s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Slots */}
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">예약 가능 시간</h3>
          {availableSlots.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">가능한 시간대가 없습니다</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot, i) => (
                <button
                  key={i}
                  onClick={() => handleBookSlot(slot)}
                  disabled={!slot.is_available || loading}
                  className={`btn btn-sm ${
                    slot.is_available
                      ? 'btn-outline btn-primary'
                      : 'btn-disabled bg-base-200'
                  }`}
                >
                  {slot.start_time}
                  {!slot.is_available && <Check size={12} className="ml-1" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
