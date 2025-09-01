import { TestSimple } from "@/components/test-simple"

export default function TestSimplePage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🧪 Simple Test Page</h1>
      <p className="mb-6">This page tests basic component imports without complex dependencies.</p>
      
      <TestSimple />
      
      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-green-800">
          <strong>Success!</strong> If you can see the test component above, basic imports are working.
        </p>
      </div>
    </div>
  )
}
