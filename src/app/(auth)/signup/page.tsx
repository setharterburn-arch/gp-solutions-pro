import Link from 'next/link'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-stone-200 p-8 text-center">
        <h1 className="text-2xl font-bold text-stone-900">Sign-up is disabled</h1>
        <p className="text-stone-600 mt-3">
          Contact your administrator to get a GP Solutions account.
        </p>
        <Link href="/login" className="inline-block mt-6 text-teal-700 font-medium hover:underline">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
