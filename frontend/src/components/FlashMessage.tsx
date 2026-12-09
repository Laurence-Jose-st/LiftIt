import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Alert } from 'react-bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'

function FlashMessage() {
  const location = useLocation()
  const [message, setMessage] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Check for flash message in router state (one-time, doesn't persist on refresh)
    if (location.state?.flashMessage) {
      setMessage(location.state.flashMessage)
      setIsVisible(true)

      // Clear the message from router state to prevent re-display
      window.history.replaceState({}, document.title, location.pathname)

      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => setMessage(null), 300) // Clear after fade out
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [location])

  if (!message || !isVisible) {
    return null
  }

  return (
    <div className="container mt-3">
      <Alert
        variant="success"
        dismissible
        onClose={() => {
          setIsVisible(false)
          setTimeout(() => setMessage(null), 300)
        }}
        className="fade show"
      >
        {message}
      </Alert>
    </div>
  )
}

export default FlashMessage
