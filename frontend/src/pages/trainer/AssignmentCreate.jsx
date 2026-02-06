import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Video } from 'lucide-react'
import Header from '../../components/common/Header'
import useUiStore from '../../store/uiStore'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function AssignmentCreate() {
  const navigate = useNavigate()
  const { showToast } = useUiStore()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    member_id: '',
    title: '',
    description: '',
    video_url: '',
    image_url: '',
    due_date: '',
  })

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      const { data } = await api.get(API.MEMBERS.LIST)
      setMembers(data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.member_id || !form.title) {
      showToast('회원과 제목을 입력해주세요', 'warning')
      return
    }
    setLoading(true)
    try {
      await api.post(API.ASSIGNMENTS.LIST, {
        ...form,
        due_date: form.due_date || null,
        video_url: form.video_url || null,
        image_url: form.image_url || null,
      })
      showToast('숙제가 출제되었습니다!', 'success')
      navigate('/trainer/assignments')
    } catch (err) {
      showToast('숙제 출제에 실패했습니다', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Header title="숙제 출제" showBack />

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">회원 선택 *</span></label>
          <select
            className="select select-bordered w-full"
            value={form.member_id}
            onChange={(e) => setForm({ ...form, member_id: e.target.value })}
          >
            <option value="">회원을 선택하세요</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.user_name}</option>
            ))}
          </select>
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">제목 *</span></label>
          <input
            type="text"
            placeholder="숙제 제목 (예: 오운완 인증)"
            className="input input-bordered w-full"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">설명</span></label>
          <textarea
            placeholder="숙제 설명을 입력하세요..."
            className="textarea textarea-bordered w-full"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">영상 URL</span></label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="맞춤 운동 영상 URL"
              className="input input-bordered w-full"
              value={form.video_url}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
            />
            <button type="button" className="btn btn-outline btn-sm">
              <Upload size={14} />
            </button>
          </div>
          <label className="label">
            <span className="label-text-alt text-gray-400">회원에게 참고할 맞춤 영상을 올려주세요</span>
          </label>
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">이미지 URL</span></label>
          <input
            type="url"
            placeholder="참고 이미지 URL"
            className="input input-bordered w-full"
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">마감일</span></label>
          <input
            type="date"
            className="input input-bordered w-full"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`btn btn-primary w-full mt-4 ${loading ? 'loading' : ''}`}
        >
          {loading ? '출제 중...' : '숙제 출제'}
        </button>
      </form>
    </div>
  )
}
