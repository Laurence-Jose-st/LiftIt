import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const UserRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="text-center mt-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  }

  // Allow guests to access public preview
  if (!user) {
    return <>{children}</>
  }

  const userRole = user.role?.toUpperCase()

  // Redirect admins to admin dashboard
  if (userRole === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}

export default UserRoute
