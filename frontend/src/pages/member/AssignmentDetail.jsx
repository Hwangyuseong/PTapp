import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Camera, Send, MessageSquare, Star } from 'lucide-react'
import Header from '../../components/common/Header'
import useUiStore from '../../store/uiStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function AssignmentDetail() {
  const { id } = useParams()
  const { showToast } = useUiStore()
  const [assignment, setAssignment] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submission, setSubmission] = useState({
    content: '',
    photo_url: '',
    video_url: '',
  })

  useEffect(() => {
    fetchAssignment()
  }, [id])

  const fetchAssignment = async () => {
    try {
      const { data } = await api.get(API.ASSIGNMENTS.DETAIL(id))
      setAssignment(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async () => {
    if (!submission.content && !submission.photo_url) {
      showToast('인증 내용 또는 사진을 첨부해주세요', 'warning')
      return
    }
    setSubmitting(true)
    try {
      await api.post(API.ASSIGNMENTS.SUBMIT(id), submission)
      showToast('숙제를 제출했습니다!', 'success')
      fetchAssignment()
    } catch (err) {
      showToast(err.response?.data?.detail || '제출에 실패했습니다', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (!assignment) return null

  return (
    <div>
      <Header title="숙제 상세" showBack />

      <div className="p-4 space-y-4">
        {/* Assignment Info */}
        <div className="bg-white rounded-xl p-4 border border-base-300">
          <h2 className="text-lg font-bold text-neutral">{assignment.title}</h2>
          {assignment.description && (
            <p className="text-sm text-gray-600 mt-2">{assignment.description}</p>
          )}
          {assignment.due_date && (
            <p className="text-xs text-gray-400 mt-2">마감일: {assignment.due_date}</p>
          )}
        </div>

        {/* Trainer Video */}
        {assignment.video_url && (
          <div className="bg-white rounded-xl p-4 border border-base-300">
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <Play size={16} className="text-primary" /> 강사 영상
            </h3>
            <video
              src={assignment.video_url}
              controls
              className="w-full rounded-lg"
              poster={assignment.image_url}
            />
          </div>
        )}

        {/* Trainer Image */}
        {assignment.image_url && !assignment.video_url && (
          <div className="bg-white rounded-xl p-4 border border-base-300">
            <img src={assignment.image_url} alt="참고 이미지" className="w-full rounded-lg" />
          </div>
        )}

        {/* Submission Section */}
        {assignment.status === 'pending' && (
          <div className="bg-white rounded-xl p-4 border border-base-300">
            <h3 className="text-sm font-semibold mb-3">완료 인증</h3>
            <textarea
              placeholder="운동 완료 인증 메시지를 입력하세요 (오운완!)"
              className="textarea textarea-bordered w-full mb-3"
              rows={3}
              value={submission.content}
              onChange={(e) => setSubmission({ ...submission, content: e.target.value })}
            />
            <div className="flex gap-2 mb-3">
              <button className="btn btn-outline btn-sm gap-1">
                <Camera size={14} /> 사진 첨부
              </button>
            </div>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className={`btn btn-primary w-full gap-1 ${submitting ? 'loading' : ''}`}
            >
              <Send size={16} /> 제출하기
            </button>
          </div>
        )}

        {/* Submission Info */}
        {assignment.submission && (
          <div className="bg-accent/10 rounded-xl p-4 border border-accent/30">
            <h3 className="text-sm font-semibold text-accent mb-2">제출 완료</h3>
            <p className="text-sm text-gray-700">{assignment.submission.content}</p>
            {assignment.submission.photo_url && (
              <img
                src={assignment.submission.photo_url}
                alt="인증 사진"
                className="w-full rounded-lg mt-2"
              />
            )}
            <p className="text-xs text-gray-400 mt-2">
              {new Date(assignment.submission.submitted_at).toLocaleString('ko-KR')}
            </p>
          </div>
        )}

        {/* Feedbacks */}
        {assignment.feedbacks?.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1">
              <MessageSquare size={16} className="text-primary" /> 강사 피드백
            </h3>
            {assignment.feedbacks.map((fb) => (
              <div key={fb.id} className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                <p className="text-sm text-gray-700">{fb.content}</p>
                {fb.rating && (
                  <div className="flex items-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        className={n <= fb.rating ? 'text-warning fill-warning' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(fb.created_at).toLocaleString('ko-KR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
