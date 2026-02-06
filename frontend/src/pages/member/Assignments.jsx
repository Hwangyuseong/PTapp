import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, CheckCircle, Clock, MessageSquare, Play } from 'lucide-react'
import Header from '../../components/common/Header'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

const statusConfig = {
  pending: { label: '미완료', color: 'badge-warning', icon: Clock },
  submitted: { label: '제출완료', color: 'badge-info', icon: CheckCircle },
  reviewed: { label: '피드백완료', color: 'badge-success', icon: MessageSquare },
}

export default function Assignments() {
  const navigate = useNavigate()
  const [assignments, setAssignments] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchAssignments()
  }, [filter])

  const fetchAssignments = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {}
      const { data } = await api.get(API.ASSIGNMENTS.LIST, { params })
      setAssignments(data)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <Header title="숙제" showBack={false} />

      <div className="p-4 space-y-4">
        {/* Filter Tabs */}
        <div className="flex gap-2">
          {[
            { key: 'all', label: '전체' },
            { key: 'pending', label: '미완료' },
            { key: 'submitted', label: '제출완료' },
            { key: 'reviewed', label: '피드백' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`btn btn-sm ${filter === tab.key ? 'btn-primary' : 'btn-ghost'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Assignment List */}
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <ClipboardList size={48} strokeWidth={1} />
            <p className="mt-4 text-sm">숙제가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => {
              const config = statusConfig[a.status] || statusConfig.pending
              const StatusIcon = config.icon
              return (
                <div
                  key={a.id}
                  onClick={() => navigate(`/assignments/${a.id}`)}
                  className="bg-white rounded-xl p-4 border border-base-300 cursor-pointer hover:border-primary transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-neutral">{a.title}</h3>
                    <span className={`badge ${config.color} badge-sm gap-1`}>
                      <StatusIcon size={12} />
                      {config.label}
                    </span>
                  </div>
                  {a.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-2">{a.description}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    {a.video_url && (
                      <span className="flex items-center gap-1">
                        <Play size={12} /> 영상 포함
                      </span>
                    )}
                    {a.due_date && <span>마감: {a.due_date}</span>}
                    <span>{new Date(a.created_at).toLocaleDateString('ko-KR')}</span>
                  </div>
                  {/* Feedbacks */}
                  {a.feedbacks?.length > 0 && (
                    <div className="mt-3 bg-base-200 rounded-lg p-3">
                      <p className="text-xs font-semibold text-primary mb-1">
                        <MessageSquare size={12} className="inline mr-1" />
                        강사 피드백
                      </p>
                      <p className="text-sm text-gray-700">{a.feedbacks[a.feedbacks.length - 1].content}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
