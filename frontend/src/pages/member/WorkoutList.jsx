import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dumbbell, ChevronRight } from 'lucide-react'
import Header from '../../components/common/Header'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function WorkoutList() {
  const navigate = useNavigate()
  const [programs, setPrograms] = useState([])

  useEffect(() => {
    fetchPrograms()
  }, [])

  const fetchPrograms = async () => {
    try {
      const { data } = await api.get(API.WORKOUTS.LIST)
      setPrograms(data)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <Header title="운동 프로그램" showBack={false} />

      <div className="p-4 space-y-3">
        {programs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Dumbbell size={48} strokeWidth={1} />
            <p className="mt-4 text-sm">배정된 운동 프로그램이 없습니다</p>
          </div>
        ) : (
          programs.map((program) => (
            <div
              key={program.id}
              onClick={() => navigate(`/workout/${program.id}`)}
              className="bg-white rounded-xl p-4 border border-base-300 cursor-pointer hover:border-primary transition-colors flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold text-neutral">{program.title}</h3>
                {program.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">{program.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                  {program.week_number && <span>{program.week_number}주차</span>}
                  {program.target_date && <span>{program.target_date}</span>}
                  <span>{program.exercises?.length || 0}개 종목</span>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
