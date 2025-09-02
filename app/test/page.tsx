export default function TestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-purple-800">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-white mb-8 gradient-text">
            Design System Test
          </h1>
          <p className="text-xl text-white/80 mb-12">
            Testing if our revamped CSS design system is working
          </p>
          
          {/* Test Basic Tailwind */}
          <div className="mb-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4">Basic Tailwind Test</h2>
              <p className="text-white/70">If you can see this styled card, Tailwind is working.</p>
            </div>
          </div>

          {/* Test Landing Page CSS */}
          <div className="mb-8">
            <div className="landing-hero-revolution">
              <h2 className="text-2xl font-bold text-white mb-4">Landing Page CSS Test</h2>
              <p className="text-white/70">If this has special effects, landing page CSS is working.</p>
            </div>
          </div>

          {/* Test Customer Dashboard CSS */}
          <div className="mb-8">
            <div className="customer-nav-floating p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Customer Dashboard CSS Test</h2>
              <p className="text-white/70">If this looks floating/glassy, customer CSS is working.</p>
            </div>
          </div>

          {/* Test Menu Page CSS */}
          <div className="mb-8">
            <div className="menu-page-quantum-container p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Menu Page CSS Test</h2>
              <p className="text-white/70">If this has quantum effects, menu CSS is working.</p>
            </div>
          </div>

          {/* Test Global Utilities */}
          <div className="mb-8">
            <button className="neo-button">Neo Button Test</button>
            <button className="floating-card p-4 ml-4">Floating Card Test</button>
          </div>
        </div>
      </div>
    </div>
  )
}
