import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import Loading from './components/common/Loading'
import Layout from './components/common/Layout'

// Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Member
import MemberHome from './pages/member/Home'
import WorkoutList from './pages/member/WorkoutList'
import MemberSchedule from './pages/member/Schedule'
import Assignments from './pages/member/Assignments'
import AssignmentDetail from './pages/member/AssignmentDetail'
import LessonVideos from './pages/member/LessonVideos'
import Profile from './pages/member/Profile'

// Trainer
import TrainerDashboard from './pages/trainer/Dashboard'
import MemberManage from './pages/trainer/MemberManage'
import TrainerAssignments from './pages/trainer/TrainerAssignments'
import AssignmentCreate from './pages/trainer/AssignmentCreate'
import TrainerSchedule from './pages/trainer/TrainerSchedule'
import TrainerSettings from './pages/trainer/TrainerSettings'

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore()
  if (isLoading) return <Loading />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

function App() {
  const { initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected with Layout */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Member */}
          <Route path="/" element={<MemberHome />} />
          <Route path="/workout" element={<WorkoutList />} />
          <Route path="/schedule" element={<MemberSchedule />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/assignments/:id" element={<AssignmentDetail />} />
          <Route path="/lesson-videos" element={<LessonVideos />} />
          <Route path="/profile" element={<Profile />} />

          {/* Trainer */}
          <Route path="/trainer" element={<TrainerDashboard />} />
          <Route path="/trainer/members" element={<MemberManage />} />
          <Route path="/trainer/assignments" element={<TrainerAssignments />} />
          <Route path="/trainer/assignments/create" element={<AssignmentCreate />} />
          <Route path="/trainer/schedule" element={<TrainerSchedule />} />
          <Route path="/trainer/settings" element={<TrainerSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
