import { useState, useEffect } from 'react'
import { Plus, Clock, Trash2, Calendar as CalIcon } from 'lucide-react'
import Header from '../../components/common/Header'
import useUiStore from '../../store/uiStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

const dayNames = ['월', '화', '수', '목', '금', '토', '일']

export default function TrainerSchedule() {
  const { showToast } = useUiStore()
  const [availability, setAvailability] = useState([])
  const [schedules, setSchedules] = useState([])
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [showAdd, setShowAdd] = useState(false)
  const [newSlot, setNewSlot] = useState({
    day_of_week: 0,
    start_time: '09:00',
    end_time: '18:00',
    slot_duration_minutes: 60,
  })

  useEffect(() => {
    fetchAvailability()
    fetchSchedules()
  }, [selectedDate])

  const fetchAvailability = async () => {
    try {
      const { data } = await api.get(API.SCHEDULES.AVAILABILITY)
      setAvailability(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchSchedules = async () => {
    try {
      const { data } = await api.get(API.SCHEDULES.LIST, {
        params: { start_date: selectedDate, end_date: selectedDate },
      })
      setSchedules(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddAvailability = async () => {
    try {
      await api.post(API.SCHEDULES.AVAILABILITY, newSlot)
      showToast('가용 시간이 추가되었습니다', 'success')
      setShowAdd(false)
      fetchAvailability()
    } catch (err) {
      showToast('추가에 실패했습니다', 'error')
    }
  }

  const handleDeleteAvailability = async (id) => {
    try {
      await api.delete(`${API.SCHEDULES.AVAILABILITY}/${id}`)
      showToast('삭제되었습니다', 'success')
      fetchAvailability()
    } catch (err) {
      showToast('삭제에 실패했습니다', 'error')
    }
  }

  return (
    <div>
      <Header title="일정 관리" showBack={false} />

      <div className="p-4 space-y-6">
        {/* Available Time Settings */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-600">강의 가능 시간 설정</h3>
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="btn btn-primary btn-xs gap-1"
            >
              <Plus size={12} /> 추가
            </button>
          </div>

          {showAdd && (
            <div className="bg-white rounded-xl p-4 border border-primary mb-3 space-y-3">
              <div className="form-control">
                <label className="label"><span className="label-text text-xs">요일</span></label>
                <select
                  className="select select-bordered select-sm w-full"
                  value={newSlot.day_of_week}
                  onChange={(e) => setNewSlot({ ...newSlot, day_of_week: parseInt(e.target.value) })}
                >
                  {dayNames.map((d, i) => (
                    <option key={i} value={i}>{d}요일</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label"><span className="label-text text-xs">시작 시간</span></label>
                  <input
                    type="time"
                    className="input input-bordered input-sm"
                    value={newSlot.start_time}
                    onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                  />
                </div>
                <div className="form-control">
                  <label className="label"><span className="label-text text-xs">종료 시간</span></label>
                  <input
                    type="time"
                    className="input input-bordered input-sm"
                    value={newSlot.end_time}
                    onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text text-xs">슬롯 시간 (분)</span></label>
                <select
                  className="select select-bordered select-sm"
                  value={newSlot.slot_duration_minutes}
                  onChange={(e) => setNewSlot({ ...newSlot, slot_duration_minutes: parseInt(e.target.value) })}
                >
                  <option value={30}>30분</option>
                  <option value={60}>60분</option>
                  <option value={90}>90분</option>
                </select>
              </div>
              <button onClick={handleAddAvailability} className="btn btn-primary btn-sm w-full">
                저장
              </button>
            </div>
          )}

          {/* Availability List by Day */}
          <div className="space-y-2">
            {dayNames.map((day, idx) => {
              const daySlots = availability.filter((a) => a.day_of_week === idx)
              if (daySlots.length === 0) return null
              return (
                <div key={idx} className="bg-white rounded-xl p-3 border border-base-300">
                  <h4 className="font-semibold text-sm text-primary mb-2">{day}요일</h4>
                  {daySlots.map((slot) => (
                    <div key={slot.id} className="flex justify-between items-center text-sm">
                      <span className="flex items-center gap-1">
                        <Clock size={14} className="text-gray-400" />
                        {slot.start_time} - {slot.end_time} ({slot.slot_duration_minutes}분)
                      </span>
                      <button
                        onClick={() => handleDeleteAvailability(slot.id)}
                        className="btn btn-ghost btn-xs text-error"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>

        {/* Today's Schedule */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-gray-600">오늘 일정</h3>
            <input
              type="date"
              className="input input-bordered input-xs"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          {schedules.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">일정이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {schedules.map((s) => (
                <div key={s.id} className="bg-white rounded-xl p-3 border border-base-300 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <CalIcon size={16} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{s.start_time} - {s.end_time}</p>
                    <p className="text-xs text-gray-400">{s.member_name || '회원'}</p>
                  </div>
                  <span className={`badge badge-sm ${
                    s.status === 'scheduled' ? 'badge-primary' :
                    s.status === 'completed' ? 'badge-success' : 'badge-ghost'
                  }`}>{s.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
