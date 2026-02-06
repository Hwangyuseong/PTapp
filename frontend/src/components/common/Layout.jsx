import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import Toast from './Toast'

export default function Layout() {
  return (
    <div className="app-container">
      <div className="main-content">
        <Outlet />
      </div>
      <BottomNav />
      <Toast />
    </div>
  )
}
