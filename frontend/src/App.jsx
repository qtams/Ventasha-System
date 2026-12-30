import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/context.js'
import VentashaIntro from './components/VentashaIntro.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import Activity from './pages/Activity.jsx'
import BarcodePage from './pages/BarcodePage.jsx'
import CheckIn from './pages/CheckIn.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import Revenue from './pages/Revenue.jsx'
import Users from './pages/Users.jsx'

export default function App() {
  const { user } = useAuth()
  const [loginShown, setLoginShown] = useState(false)
  if (user === undefined) return null // checking the session
  if (!user && !loginShown) setLoginShown(true)
  return (
    <>
      {/* Plays when the login page appears and again after signing in (new key), not on a refresh while signed in. */}
      {loginShown && <VentashaIntro key={user ? 'app' : 'login'} />}
      {user ? (
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="check-in" element={<CheckIn />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/edit" element={<Profile editing />} />
            {user.role === 'admin' && (
              <>
                <Route path="users" element={<Users />} />
                <Route path="barcode" element={<BarcodePage />} />
                <Route path="revenue" element={<Revenue />} />
                <Route path="activity" element={<Activity />} />
              </>
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      ) : <Login />}
    </>
  )
}
