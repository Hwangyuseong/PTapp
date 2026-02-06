import { useState, useEffect } from 'react'
import { Play, Calendar } from 'lucide-react'
import Header from '../../components/common/Header'
import api from '../../services/api'
import { API } from '../../constants/apiEndpoints'

export default function LessonVideos() {
  const [videos, setVideos] = useState([])

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    try {
      const { data } = await api.get(API.ASSIGNMENTS.VIDEOS)
      setVideos(data)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <Header title="레슨 영상" showBack />

      <div className="p-4 space-y-3">
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Play size={48} strokeWidth={1} />
            <p className="mt-4 text-sm">레슨 영상이 없습니다</p>
          </div>
        ) : (
          videos.map((video) => (
            <div key={video.id} className="bg-white rounded-xl overflow-hidden border border-base-300">
              <div className="relative">
                {video.thumbnail_url ? (
                  <img src={video.thumbnail_url} alt={video.title} className="w-full h-48 object-cover" />
                ) : (
                  <div className="w-full h-48 bg-base-200 flex items-center justify-center">
                    <Play size={40} className="text-gray-400" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                    <Play size={24} className="text-primary ml-1" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-neutral">{video.title}</h3>
                {video.description && (
                  <p className="text-sm text-gray-500 mt-1">{video.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                  <Calendar size={12} />
                  <span>{video.lesson_date || new Date(video.created_at).toLocaleDateString('ko-KR')}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
