import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Signup from '../components/Signup'
import ProfileSetup from '../components/ProfileSetup'
import { registerUser } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

interface SignupData {
  username: string
  email: string
  password: string
  verificationToken: string
}

function SignupPage() {
  const { login, token } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [signupData, setSignupData] = useState<SignupData | null>(null)

  const handleSignup = async (data: SignupData) => {
    try {
      const response = await registerUser(data)
      console.log('User signed up:', response)

      // Store signup data for Screen 2
      setSignupData({
        username: data.username,
        email: data.email,
        password: data.password,
        verificationToken: data.verificationToken
      })

      // Use AuthContext login function to store token
      login(response.data.token, response.data.user)

      // Move to Screen 2 (Profile Setup)
      setStep(2)
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  // Screen 1: Account Creation
  if (step === 1) {
    return (
      <Signup
        onSubmit={handleSignup}
        title="Create Account"
      />
    )
  }

  // Screen 2: Profile Setup (only renders if signupData exists)
  if (step === 2 && signupData) {
    return (
      <ProfileSetup
        email={signupData.email}
        username={signupData.username}
        token={token || ''}
      />
    )
  }

  return null
}

export default SignupPage;