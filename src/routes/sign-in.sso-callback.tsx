import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useClerk } from '@clerk/clerk-react'
import { useEffect } from 'react'

export const Route = createFileRoute('/sign-in/sso-callback')({
  component: SSOCallbackPage,
})

function SSOCallbackPage() {
  const clerk = useClerk()
  const navigate = useNavigate()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await clerk.handleRedirectCallback({
          signInForceRedirectUrl: '/',
          signUpForceRedirectUrl: '/',
        })
        // Navigation will be handled by the callback above
        navigate({ to: '/' })
      } catch (error) {
        console.error('Error handling redirect callback:', error)
        // Redirect to sign-in page on error
        navigate({ to: '/sign-in' })
      }
    }

    handleCallback()
  }, [clerk, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <p>Completing sign-in...</p>
      </div>
    </div>
  )
}
