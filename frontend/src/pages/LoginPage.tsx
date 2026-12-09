import Login from '../components/Login'
import { loginUser } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

function LoginPage() {
  const { login } = useAuth()

  const handleLogin = async (credentials: { email: string; password: string }) => {
    try {
      const response = await loginUser(credentials)

      // Use AuthContext login function
      login(response.data.token, response.data.user)

      // Check user role (case-insensitive) and redirect accordingly
      const userRole = response.data.user.role?.toUpperCase()
      if (userRole === 'ADMIN') {
        window.location.href = '/admin'
      } else {
        window.location.href = '/'
      }
    } catch (error) {
      throw error
    }
  }

  return (
    <Login
      onLogin={handleLogin}
      title="Welcome Back"
    />
  )
}

export default LoginPage
