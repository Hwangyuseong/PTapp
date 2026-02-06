import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ClipboardList, MessageSquare, CheckCircle, Clock, Star } from 'lucide-react'
import Header from '../../components/common/Header'
import useUiStore from '../../store/uiStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function TrainerAssignments() {
  const navigate = useNavigate()
  const { showToast } = useUiStore()
  const [assignments, setAssignments] = useState([])
  const [filter, setFilter] = useState('all')
  const [showCreate, setShowCreate] = useState(false)
  const [feedbackModal, setFeedbackModal] = useState(null)
  const [feedbackContent, setFeedbackContent] = useState('')
  const [feedbackRating, setFeedbackRating] = useState(0)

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

  const handleFeedback = async (assignmentId) => {
    if (!feedbackContent.trim()) {
      showToast('피드백 내용을 입력해주세요', 'warning')
      return
    }
    try {
      await api.post(API.ASSIGNMENTS.FEEDBACK(assignmentId), {
        content: feedbackContent,
        rating: feedbackRating || null,
      })
      showToast('피드백을 전송했습니다!', 'success')
      setFeedbackModal(null)
      setFeedbackContent('')
      setFeedbackRating(0)
      fetchAssignments()
    } catch (err) {
      showToast('피드백 전송에 실패했습니다', 'error')
    }
  }

  return (
    <div>
      <Header title="숙제 관리" showBack={false} />

      <div className="p-4 space-y-4">
        {/* Actions */}
        <button
          onClick={() => navigate('/trainer/assignments/create')}
          className="btn btn-primary w-full gap-1"
        >
          <Plus size={18} /> 숙제 출제하기
        </button>

        {/* Filter */}
        <div className="flex gap-2 overflow-x-auto">
          {[
            { key: 'all', label: '전체' },
            { key: 'submitted', label: '제출됨 (피드백 대기)' },
            { key: 'pending', label: '미제출' },
            { key: 'reviewed', label: '피드백 완료' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`btn btn-sm whitespace-nowrap ${filter === tab.key ? 'btn-primary' : 'btn-ghost'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Assignment List */}
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-gray-400">
            <ClipboardList size={48} strokeWidth={1} />
            <p className="mt-4 text-sm">숙제가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => (
              <div key={a.id} className="bg-white rounded-xl p-4 border border-base-300">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-neutral text-sm">{a.title}</h3>
                  <span className={`badge badge-sm ${
                    a.status === 'submitted' ? 'badge-info' :
                    a.status === 'reviewed' ? 'badge-success' :
                    'badge-warning'
                  }`}>
                    {a.status === 'submitted' ? '제출됨' :
                     a.status === 'reviewed' ? '피드백 완료' : '미제출'}
                  </span>
                </div>

                {a.description && (
                  <p className="text-xs text-gray-500 line-clamp-1">{a.description}</p>
                )}

                {/* Submission preview */}
                {a.submission && (
                  <div className="mt-2 bg-accent/5 rounded-lg p-3 border border-accent/20">
                    <p className="text-xs font-semibold text-accent mb-1">회원 인증</p>
                    <p className="text-sm text-gray-700">{a.submission.content}</p>
                  </div>
                )}

                {/* Feedback button for submitted assignments */}
                {a.status === 'submitted' && (
                  <button
                    onClick={() => setFeedbackModal(a.id)}
                    className="btn btn-primary btn-sm btn-outline w-full mt-3 gap-1"
                  >
                    <MessageSquare size={14} /> 피드백 작성
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-[480px] rounded-t-2xl p-5 space-y-4">
            <h3 className="text-lg font-bold">피드백 작성</h3>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setFeedbackRating(n)}>
                  <Star
                    size={24}
                    className={n <= feedbackRating ? 'text-warning fill-warning' : 'text-gray-300'}
                  />
                </button>
              ))}
            </div>

            <textarea
              placeholder="피드백 내용을 입력하세요..."
              className="textarea textarea-bordered w-full"
              rows={4}
              value={feedbackContent}
              onChange={(e) => setFeedbackContent(e.target.value)}
            />

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setFeedbackModal(null)
                  setFeedbackContent('')
                  setFeedbackRating(0)
                }}
                className="btn btn-ghost flex-1"
              >
                취소
              </button>
              <button
                onClick={() => handleFeedback(feedbackModal)}
                className="btn btn-primary flex-1"
              >
                전송
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
