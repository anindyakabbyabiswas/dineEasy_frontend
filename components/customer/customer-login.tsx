"use client"

import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { GoogleLogin } from '@react-oauth/google'
import { ChefHat, Mail, Lock, AlertCircle } from 'lucide-react'

export function CustomerLogin() {
  const { customerLogin, isLoading, error, clearError } = useAuth()
  const [showGoogleLogin, setShowGoogleLogin] = useState(true)
  const [localError, setLocalError] = useState<string | null>(null)

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      if (credentialResponse.credential) {
        console.log('🔐 Google OAuth credential received, attempting login...')
        console.log('Credential details:', {
          credential: credentialResponse.credential.substring(0, 50) + '...',
          clientId: credentialResponse.clientId
        })
        setLocalError(null)
        await customerLogin(credentialResponse.credential)
        console.log('✅ Customer login successful!')
      } else {
        console.log('❌ No credential in response:', credentialResponse)
        setLocalError('No credential received from Google')
      }
    } catch (err) {
      console.error('❌ Google login failed:', err)
      console.error('Login error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        stack: err instanceof Error ? err.stack : undefined,
        err
      })
      const errorMessage = err instanceof Error ? err.message : 'Google login failed. Please try again.'
      setLocalError(errorMessage)
    }
  }

  const handleGoogleError = () => {
    console.error('❌ Google login failed')
    setLocalError('Google login failed. Please try again.')
  }

  // Use local error if available, otherwise use the one from useAuth
  const displayError = localError || error

  const clearLocalError = () => {
    setLocalError(null)
    clearError()
  }

  return (
    <div className="min-h-screen flex items-center justify-center liquid-gradient p-4">
      <Card className="w-full max-w-md liquid-card border-0 scale-in">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center floating-element">
            <div className="morphing-blob w-16 h-16 flex items-center justify-center">
              <ChefHat className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-bold theme-text glow-text liquid-text">Welcome to DineEASY</CardTitle>
            <CardDescription className="theme-text-muted">
              Sign in to your customer account
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {displayError && (
            <Alert variant="destructive" className="glass-card border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-red-600 dark:text-red-200">{displayError}</AlertDescription>
            </Alert>
          )}

          {showGoogleLogin ? (
            <div className="space-y-4">
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  useOneTap
                  theme="filled_blue"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                />
              </div>
              
              <div className="text-center">
                <p className="text-sm theme-text-muted">
                  By signing in, you agree to our terms of service and privacy policy
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  disabled={isLoading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  disabled={isLoading}
                />
              </div>
              
              <Button 
                className="w-full" 
                disabled={isLoading}
                onClick={() => setShowGoogleLogin(true)}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </div>
          )}

          <div className="text-center">
                          <Button
                variant="link"
                className="text-sm theme-text-muted hover:theme-text liquid-text"
                onClick={() => setShowGoogleLogin(!showGoogleLogin)}
              >
                {showGoogleLogin ? 'Use email/password instead' : 'Use Google Sign-In instead'}
              </Button>
          </div>

            <div className="text-center text-sm theme-text-muted">
              <p>Don't have an account? Contact restaurant staff for assistance.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}
