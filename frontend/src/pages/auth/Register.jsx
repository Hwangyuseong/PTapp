import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Dumbbell, ArrowLeft } from 'lucide-react'
import { authService } from '../../services/authService'
import useUiStore from '../../store/uiStore'

export default function Register() {
  const navigate = useNavigate()
  const { showToast } = useUiStore()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: role선택, 2: 정보입력
  const [form, setForm] = useState({
    role: '',
    username: '',
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    phone: '',
  })

  const handleRoleSelect = (role) => {
    setForm({ ...form, role })
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.username || !form.email || !form.password || !form.name) {
      showToast('필수 항목을 입력해주세요', 'warning')
      return
    }
    if (form.password !== form.passwordConfirm) {
      showToast('비밀번호가 일치하지 않습니다', 'error')
      return
    }
    if (form.password.length < 6) {
      showToast('비밀번호는 6자 이상이어야 합니다', 'warning')
      return
    }

    setLoading(true)
    try {
      await authService.register({
        username: form.username,
        email: form.email,
        password: form.password,
        name: form.name,
        phone: form.phone,
        role: form.role,
      })
      showToast('회원가입이 완료되었습니다!', 'success')
      navigate('/login')
    } catch (err) {
      showToast(err.response?.data?.detail || '회원가입에 실패했습니다', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (step === 1) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-base-100">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4">
              <Dumbbell size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-neutral">회원가입</h1>
            <p className="text-sm text-gray-500 mt-1">사용자 유형을 선택해주세요</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleRoleSelect('trainer')}
              className="btn btn-outline btn-primary w-full h-20 flex flex-col gap-1"
            >
              <span className="text-lg font-bold">트레이너</span>
              <span className="text-xs font-normal opacity-70">회원 관리, 프로그램 작성</span>
            </button>

            <button
              onClick={() => handleRoleSelect('member')}
              className="btn btn-outline btn-secondary w-full h-20 flex flex-col gap-1"
            >
              <span className="text-lg font-bold">회원</span>
              <span className="text-xs font-normal opacity-70">운동 기록, 일정 확인</span>
            </button>
          </div>

          <div className="text-center mt-6">
            <Link to="/login" className="text-sm text-gray-500">
              이미 계정이 있으신가요? <span className="text-primary font-semibold">로그인</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base-100">
      <div className="sticky top-0 bg-white border-b border-base-300 px-4 h-14 flex items-center">
        <button onClick={() => setStep(1)} className="btn btn-ghost btn-sm btn-circle">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold ml-2">
          {form.role === 'trainer' ? '트레이너' : '회원'} 회원가입
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">이름 *</span></label>
          <input
            type="text"
            placeholder="이름"
            className="input input-bordered w-full"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">아이디 *</span></label>
          <input
            type="text"
            placeholder="아이디 (3자 이상)"
            className="input input-bordered w-full"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">이메일 *</span></label>
          <input
            type="email"
            placeholder="이메일 주소"
            className="input input-bordered w-full"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">전화번호</span></label>
          <input
            type="tel"
            placeholder="010-0000-0000"
            className="input input-bordered w-full"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">비밀번호 *</span></label>
          <input
            type="password"
            placeholder="6자 이상"
            className="input input-bordered w-full"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text font-medium">비밀번호 확인 *</span></label>
          <input
            type="password"
            placeholder="비밀번호 재입력"
            className="input input-bordered w-full"
            value={form.passwordConfirm}
            onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
          />
        </div>

        <button
          type="submit"
          className={`btn btn-primary w-full mt-6 ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? '가입 중...' : '회원가입'}
        </button>
      </form>
    </div>
  )
}
