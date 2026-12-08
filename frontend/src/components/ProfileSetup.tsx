import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'

interface ProfileSetupProps {
  email: string
  username: string
  token: string
}

const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:3000/api' : 'https://my-working-backend.vercel.app/api')

function ProfileSetup({ email, username, token }: ProfileSetupProps) {
  const navigate = useNavigate()
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Client-side validation for UX (server-side also validates)
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      const maxSize = 2 * 1024 * 1024 // 2MB

      if (!allowedTypes.includes(file.type)) {
        setError('Only JPEG, PNG, and WebP images are allowed.')
        return
      }

      if (file.size > maxSize) {
        setError('File size must be less than 2MB.')
        return
      }

      setAvatarFile(file)
      setError('')

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      console.log('Submitting profile update...')
      console.log('Token:', token ? 'exists' : 'missing')
      console.log('Has avatar:', !!avatarFile)

      let response;
      let data;

      if (avatarFile) {
        // Send as FormData if avatar is present
        const formData = new FormData()
        formData.append('avatar', avatarFile)

        response = await fetch(`${API_BASE}/users/auth/profile`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
            // Don't set Content-Type - let browser set it with boundary
          },
          body: formData
        })
      } else {
        // Send as JSON if no avatar
        response = await fetch(`${API_BASE}/users/auth/profile`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({})
        })
      }

      console.log('Response status:', response.status)

      const text = await response.text()
      console.log('Response text:', text)

      data = JSON.parse(text)
      console.log('Response data:', data)

      if (data.success) {
        // Redirect to dashboard with flash message
        navigate('/dashboard', { state: { flashMessage: 'Profile saved! Welcome to Lift It!' } })
      } else {
        setError(data.error || 'Failed to update profile')
      }
    } catch (err) {
      console.error('Profile update error:', err)
      setError('Failed to update profile')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSkip = () => {
    // Redirect to dashboard with flash message
    navigate('/dashboard', { state: { flashMessage: 'Welcome to Lift It!' } })
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="col-md-6 col-lg-4">
        <div className="card shadow bg-charcoal border-0 rounded-4">
          <div className="card-body p-4">
            <h2 className="card-title text-center mb-4 text-pure-white text-fonts">Profile Setup</h2>

            {error && (
              <div className="alert alert-danger bg-charcoal border-0 text-pure-white" role="alert">
                {error}
              </div>
            )}

            {/* Display values from Screen 1 */}
            <div className="mb-4 p-3 bg-off-black rounded">
              <p className="mb-1 text-off-white text-fonts"><strong>Email:</strong> {email}</p>
              <p className="mb-0 text-off-white text-fonts"><strong>Username:</strong> {username}</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="avatar" className="form-label text-pure-white text-fonts">
                  Profile Picture (optional)
                </label>
                <input
                  type="file"
                  className="form-control border-0 border-bottom bg-charcoal text-pure-white text-fonts"
                  id="avatar"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleFileChange}
                />
                <small className="text-off-white text-fonts">Max size: 2MB. Allowed: JPEG, PNG, WebP</small>
              </div>

              {avatarPreview && (
                <div className="mb-3 text-center">
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="rounded-circle"
                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                  />
                </div>
              )}

              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-1 border-0 text-fonts"
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save Profile'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-light flex-1 text-fonts"
                  onClick={handleSkip}
                  disabled={isLoading}
                >
                  Skip
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileSetup
