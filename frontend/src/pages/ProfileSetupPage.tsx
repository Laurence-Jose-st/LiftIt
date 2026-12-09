import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { profileSetup } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import 'bootstrap/dist/css/bootstrap.min.css'

function ProfileSetupPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, login } = useAuth()

  // Get state from Screen 1 (signup)
  const [username, setUsername] = useState(location.state?.username || user?.username || '')
  const [bio, setBio] = useState('')
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setProfilePhoto(file)
      setPreviewUrl(URL.createObjectURL(file))
      setError('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('username', username)
      if (bio) formData.append('bio', bio)
      if (profilePhoto) formData.append('profilePhoto', profilePhoto)

      const response = await profileSetup(formData)
      console.log('Profile setup successful:', response)

      // Update user in AuthContext if needed
      if (response.data.user) {
        login(localStorage.getItem('token')!, response.data.user)
      }

      // Post/Redirect/Get (PRG) - redirect to dashboard with GET request
      navigate('/dashboard', { state: { flashMessage: 'Profile setup completed successfully!' } })
    } catch (err: any) {
      console.error('Profile setup error:', err)
      setError(err.message || 'Failed to complete profile setup')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="col-md-6 col-lg-4">
        <div className="card shadow bg-charcoal border-0 rounded-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="card-title text-center mb-0 text-pure-white text-fonts">Profile Setup</h2>
              <a
                href="/dashboard"
                className="text-decoration-none text-off-white text-fonts"
                style={{ fontSize: '0.9rem' }}
              >
                <i className="bi bi-arrow-left"></i> Skip
              </a>
            </div>

            {error && (
              <div className="alert alert-danger bg-charcoal border-0 text-pure-white" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="username" className="form-label text-pure-white text-fonts">Username</label>
                <input
                  type="text"
                  className="form-control border-0 border-bottom bg-charcoal text-pure-white text-fonts"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter your username"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="bio" className="form-label text-pure-white text-fonts">Bio (optional)</label>
                <textarea
                  className="form-control border-0 border-bottom bg-charcoal text-pure-white text-fonts"
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself"
                  rows={3}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="profilePhoto" className="form-label text-pure-white text-fonts">Profile Photo (optional)</label>
                <input
                  type="file"
                  className="form-control border-0 border-bottom bg-charcoal text-pure-white text-fonts"
                  id="profilePhoto"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleFileChange}
                />
                <small className="text-off-white text-fonts">Allowed: JPEG, PNG, GIF, WEBP (max 2MB)</small>

                {previewUrl && (
                  <div className="mt-3 text-center">
                    <img
                      src={previewUrl}
                      alt="Profile preview"
                      className="img-fluid rounded-circle"
                      style={{ maxWidth: '150px', maxHeight: '150px' }}
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 border-0 text-fonts"
                disabled={isLoading}
              >
                {isLoading ? 'Saving...' : 'Complete Setup'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileSetupPage
