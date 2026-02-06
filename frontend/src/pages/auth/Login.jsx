import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Dumbbell, Eye, EyeOff } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import useUiStore from '../../store/uiStore'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const { showToast } = useUiStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    username: '',
    password: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.password) {
      showToast('아이디와 비밀번호를 입력해주세요', 'warning')
      return
    }
    setLoading(true)
    try {
      const data = await login(form)
      showToast('로그인 성공!', 'success')
      if (data.user.role === 'trainer') {
        navigate('/trainer')
      } else {
        navigate('/')
      }
    } catch (err) {
      showToast(err.response?.data?.detail || '로그인에 실패했습니다', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-base-100">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4">
            <Dumbbell size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-neutral">핏트레이너</h1>
          <p className="text-sm text-gray-500 mt-1">트레이너 전용 회원 관리</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">아이디</span>
            </label>
            <input
              type="text"
              placeholder="아이디를 입력하세요"
              className="input input-bordered w-full"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">비밀번호</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="비밀번호를 입력하세요"
                className="input input-bordered w-full pr-10"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="divider text-sm text-gray-400 mt-6">또는</div>

        <div className="text-center mt-4">
          <p className="text-sm text-gray-500">
            계정이 없으신가요?{' '}
            <Link to="/register" className="text-primary font-semibold">
              회원가입
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
