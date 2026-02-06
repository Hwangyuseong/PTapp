import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, UserPlus, Phone, ChevronRight } from 'lucide-react'
import Header from '../../components/common/Header'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function MemberManage() {
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')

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

  const filtered = members.filter((m) =>
    m.user_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <Header title="회원 관리" showBack={false} />

      <div className="p-4 space-y-4">
        {/* Search & Add */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="회원 검색..."
              className="input input-bordered w-full pl-10 input-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm gap-1">
            <UserPlus size={14} /> 추가
          </button>
        </div>

        {/* Member Count */}
        <p className="text-sm text-gray-500">전체 {filtered.length}명</p>

        {/* Member List */}
        <div className="space-y-2">
          {filtered.map((member) => (
            <div
              key={member.id}
              onClick={() => navigate(`/trainer/members/${member.id}`)}
              className="bg-white rounded-xl p-4 border border-base-300 cursor-pointer hover:border-primary transition-colors"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                    {member.user_name?.[0] || '?'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral text-sm">{member.user_name}</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                      {member.user_phone && (
                        <span className="flex items-center gap-1">
                          <Phone size={10} /> {member.user_phone}
                        </span>
                      )}
                      <span>등록: {member.registered_at}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.remaining_sessions !== null && (
                    <span className={`badge badge-sm ${
                      member.remaining_sessions <= 3 ? 'badge-error' : 'badge-primary'
                    }`}>
                      잔여 {member.remaining_sessions}회
                    </span>
                  )}
                  <ChevronRight size={16} className="text-gray-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
