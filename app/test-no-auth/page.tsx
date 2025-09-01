"use client"

export default function TestNoAuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">No Auth Test</h1>
        <p>This page works without AuthProvider</p>
        <p>If you see this, the issue is in AuthProvider</p>
      </div>
    </div>
  )
}
