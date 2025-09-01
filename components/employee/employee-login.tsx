"use client"

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { GoogleLogin } from '@react-oauth/google'
import { ChefHat, Mail, Lock, AlertCircle, Building2 } from 'lucide-react'

const employeeLoginSchema = z.object({
  employeeID: z.string().min(1, 'Employee ID is required'),
  password: z.string().min(1, 'Password is required'),
})

type EmployeeLoginForm = z.infer<typeof employeeLoginSchema>

export function EmployeeLogin() {
  const { employeeLogin, employeeOAuthLogin, isLoading, error, clearError } = useAuth()
  const [showGoogleLogin, setShowGoogleLogin] = useState(false)
  const [loginMethod, setLoginMethod] = useState<'credentials' | 'google'>('credentials')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<EmployeeLoginForm>({
    resolver: zodResolver(employeeLoginSchema),
    mode: 'onChange', // Validate as user types
    reValidateMode: 'onChange', // Re-validate as user types
  })

  // Watch form values
  const watchedValues = watch()
  console.log('Watched form values:', watchedValues)

  // Reset form when switching methods
  useEffect(() => {
    reset(undefined, { keepErrors: false, keepDirty: false, keepIsSubmitted: false })
    clearError()
  }, [loginMethod, reset, clearError])

  const onSubmit = async (data: EmployeeLoginForm) => {
    try {
      console.log('=== FORM SUBMISSION STARTED ===')
      console.log('Form submitted with data:', { employeeID: data.employeeID, password: '***' })
      console.log('Form validation passed, calling employeeLogin...')
      
      const result = await employeeLogin({
        employeeID: data.employeeID,
        password: data.password,
      })
      
      console.log('employeeLogin result:', result)
      console.log('=== FORM SUBMISSION COMPLETED ===')
    } catch (err) {
      console.error('Employee login failed:', err)
    }
  }

  // Debug form state
  console.log('Current form errors:', errors)
  console.log('Touched fields:', touchedFields)
  console.log('Form is submitting:', isSubmitting)
  
  // Get current form values for debugging
  const currentValues = {
    employeeID: (document.getElementById('employeeID') as HTMLInputElement)?.value || 'NOT_FOUND',
    password: (document.getElementById('password') as HTMLInputElement)?.value || 'NOT_FOUND'
  }
  console.log('Current input values:', currentValues)
  
  // Log detailed error information
  if (errors.employeeID) {
    console.log('EmployeeID error details:', errors.employeeID)
  }
  if (errors.password) {
    console.log('Password error details:', errors.password)
  }



  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      if (credentialResponse.credential) {
        await employeeOAuthLogin(credentialResponse.credential)
      }
    } catch (err) {
      console.error('Google login failed:', err)
    }
  }

  const handleGoogleError = () => {
    console.error('Google login failed')
  }

  return (
    <div className="min-h-screen flex items-center justify-center liquid-gradient p-4">
      <Card className="w-full max-w-md liquid-card border-0 scale-in">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center floating-element">
            <div className="morphing-blob w-16 h-16 flex items-center justify-center">
              <Building2 className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-bold theme-text glow-text liquid-text">Employee Portal</CardTitle>
            <CardDescription className="theme-text-muted">
              Sign in to your employee account
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="glass-card border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-red-600 dark:text-red-200">{error}</AlertDescription>
            </Alert>
          )}

          {/* Login Method Toggle */}
          <div className="flex space-x-2">
            <Button
              className={`flex-1 ${loginMethod === 'credentials' ? 'liquid-button border-0 text-white' : 'glass-card theme-border theme-text-muted'}`}
              onClick={() => {
                setLoginMethod('credentials')
                clearError()
              }}
            >
              <Lock className="h-4 w-4 mr-2" />
              Credentials
            </Button>
            <Button
              className={`flex-1 ${loginMethod === 'google' ? 'liquid-button border-0 text-white' : 'glass-card theme-border theme-text-muted'}`}
              onClick={() => {
                setLoginMethod('google')
                clearError()
              }}
            >
              <Mail className="h-4 w-4 mr-2" />
              Google
            </Button>
          </div>

          {loginMethod === 'credentials' ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="employeeID">Employee ID</Label>
                <Input
                  id="employeeID"
                  placeholder="Enter your employee ID"
                  disabled={isLoading}
                  onInput={(e) => {
                    const value = e.currentTarget.value
                    console.log('EmployeeID input value:', value)
                    setValue('employeeID', value, { shouldValidate: true })
                  }}
                />
                {errors.employeeID && touchedFields.employeeID && (
                  <p className="text-sm text-destructive">{errors.employeeID.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  disabled={isLoading}
                  onInput={(e) => {
                    const value = e.currentTarget.value
                    console.log('Password input value:', value)
                    setValue('password', value, { shouldValidate: true })
                  }}
                />
                {errors.password && touchedFields.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>
              
              <Button 
                type="submit"
                className="w-full liquid-button border-0 text-white font-semibold ripple-effect" 
                disabled={isLoading || isSubmitting}
                onClick={() => {
                  console.log('=== SIGN IN BUTTON CLICKED ===')
                  console.log('Current form errors:', errors)
                  console.log('Current touched fields:', touchedFields)
                  
                  // Get input values directly
                  const employeeIDInput = document.getElementById('employeeID') as HTMLInputElement
                  const passwordInput = document.getElementById('password') as HTMLInputElement
                  console.log('Direct input values:', {
                    employeeID: employeeIDInput?.value,
                    password: passwordInput?.value
                  })
                  
                  // Check if form should submit
                  if (employeeIDInput?.value && passwordInput?.value) {
                    console.log('✅ Both fields have values, form should submit')
                  } else {
                    console.log('❌ Missing values, form will not submit')
                  }
                }}
              >
                {isLoading || isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
              
              {/* Test button for manual login */}
              <Button 
                type="button"
                className="w-full glass-card theme-border theme-text-muted hover:theme-text" 
                disabled={isLoading}
                onClick={async () => {
                  console.log('=== MANUAL LOGIN TEST ===')
                  const employeeIDInput = document.getElementById('employeeID') as HTMLInputElement
                  const passwordInput = document.getElementById('password') as HTMLInputElement
                  
                  if (employeeIDInput && passwordInput) {
                    const testData = {
                      employeeID: employeeIDInput.value,
                      password: passwordInput.value
                    }
                    console.log('Manual login with:', testData)
                    
                    try {
                      const result = await employeeLogin(testData)
                      console.log('Manual login result:', result)
                    } catch (err) {
                      console.error('Manual login failed:', err)
                    }
                  }
                }}
              >
                Test Login (Bypass Form)
              </Button>
            </form>
          ) : (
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
                <p className="text-sm text-muted-foreground">
                  Use your Google account to sign in to the employee portal
                </p>
              </div>
            </div>
          )}

          <div className="text-center text-sm theme-text-muted">
            <p>Need help? Contact your system administrator.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
