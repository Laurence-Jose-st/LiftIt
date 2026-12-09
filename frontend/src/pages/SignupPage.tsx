import Signup from '../components/Signup'
import { registerUser } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

function SignupPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSignup = async (data: { username: string; email: string; password: string; verificationToken: string }) => {
    try {
      const response = await registerUser(data)
      console.log('User signed up:', response)

      // Use AuthContext login function
      login(response.data.token, response.data.user)

      // Redirect to Profile Setup (Screen 2) with state preservation
      navigate('/profile-setup', { state: { username: data.username } })
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }
  return (
    <Signup
      onSubmit={handleSignup}
      title="Create Account"
    />
  )
}

export default SignupPage;