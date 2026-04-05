import { signInWithPopup, googleProvider, auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { Briefcase, LogIn, Loader2, AlertCircle, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function Auth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (err.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups for this site and try again.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        setError('Sign-in was cancelled. Please try again.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Network error. Please check your internet connection and try again.');
      } else if (err.code === 'auth/internal-error') {
        setError('An internal error occurred. Please try again or check your browser settings.');
      } else {
        setError(`Error: ${err.message || 'An unexpected error occurred during sign-in.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 py-8 md:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl md:rounded-[2.5rem] shadow-2xl p-6 md:p-10 border border-slate-100">
        <div className="flex flex-col items-center mb-8 md:mb-10">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-2xl md:rounded-3xl flex items-center justify-center mb-4 md:mb-6 shadow-xl shadow-blue-100 rotate-3">
            <Briefcase className="w-8 h-8 md:w-10 md:h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2 md:mb-3 tracking-tight">Welcome Back</h1>
          <p className="text-sm md:text-base text-slate-500 text-center font-medium leading-relaxed">Join our internship program and build your career with CodeQiro WebSolution.</p>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4 text-red-600 text-sm">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div className="space-y-1">
              <p className="font-bold">Sign-in Failed</p>
              <p className="leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-4 bg-slate-900 text-white font-black py-4 px-6 rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-100 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <div className="bg-white p-1 rounded-lg group-hover:scale-110 transition-transform">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            </div>
          )}
          <span className="text-lg">{loading ? 'Connecting...' : 'Continue with Google'}</span>
        </button>

        {/* Troubleshooting Section */}
        <div className="mt-10 pt-8 border-t border-slate-100">
          <button 
            onClick={() => setShowTroubleshooting(!showTroubleshooting)}
            className="flex items-center justify-between w-full text-slate-400 hover:text-blue-600 transition-colors text-sm font-bold uppercase tracking-widest"
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              <span>Login Issues?</span>
            </div>
            {showTroubleshooting ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showTroubleshooting && (
            <div className="mt-6 space-y-4">
              <div className="bg-slate-50 p-5 rounded-2xl space-y-3">
                <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Common Solutions:</p>
                <ul className="text-xs text-slate-500 space-y-2 list-disc pl-4 font-medium">
                  <li><strong>Allow Popups:</strong> Ensure your browser isn't blocking the Google login window.</li>
                  <li><strong>Third-Party Cookies:</strong> Enable third-party cookies in your browser settings (especially in Incognito mode).</li>
                  <li><strong>Authorized Domains:</strong> Ensure this domain is added to your Firebase Console's "Authorized Domains" list.</li>
                  <li><strong>Try Another Browser:</strong> If you're on a mobile browser, try using a desktop browser.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
          Secure Authentication by Firebase
        </div>
      </div>
    </div>
  );
}
