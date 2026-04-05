import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { LogOut, User as UserIcon, LayoutDashboard, Briefcase, ShieldCheck, LogIn, UserPlus, Bell, Menu, X } from 'lucide-react';
import NotificationBar from './NotificationBar';
import { useState } from 'react';

export default function Navbar({ userData }: { userData: any }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isPublic = !userData;

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:rotate-6 transition-all">
            <Briefcase className="w-6 h-6" />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tighter">CodeQiro</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-8">
          {isPublic ? (
            <>
              <a href="/#about" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">About</a>
              <Link to="/internships" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Internships</Link>
              <a href="/#careers" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Careers</a>
              <a href="/#contact" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Contact</a>
            </>
          ) : (
            <>
              {userData?.role === 'admin' ? (
                <Link to="/admin" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Panel</span>
                </Link>
              ) : (
                <>
                  <Link to="/dashboard" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/internships" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    <span>Explore Tracks</span>
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {!isPublic && (
            <div className="lg:hidden">
              <NotificationBar />
            </div>
          )}
          
          <div className="hidden lg:flex items-center gap-4">
            {isPublic ? (
              <div className="flex items-center gap-4">
                <Link to="/auth" className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">
                  Login
                </Link>
                <Link to="/auth" className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-black hover:bg-blue-600 transition-all shadow-xl shadow-slate-100">
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4 pl-6 border-l border-slate-100">
                <NotificationBar />
                <Link to="/profile" className="flex flex-col items-end group">
                  <span className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-none">{userData?.displayName}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{userData?.role}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            onClick={toggleMenu}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 animate-in slide-in-from-top duration-300">
          <div className="container mx-auto px-4 py-8 flex flex-col gap-6">
            {isPublic ? (
              <>
                <a href="/#about" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest">About</a>
                <Link to="/internships" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest">Internships</Link>
                <a href="/#careers" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest">Careers</a>
                <a href="/#contact" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest">Contact</a>
                <hr className="border-slate-100" />
                <Link to="/auth" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest">Login</Link>
                <Link to="/auth" onClick={() => setIsMenuOpen(false)} className="bg-blue-600 text-white px-6 py-4 rounded-2xl text-center font-black uppercase tracking-widest shadow-xl shadow-blue-100">Sign Up</Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                    <UserIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-black text-slate-900">{userData?.displayName}</p>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{userData?.role}</p>
                  </div>
                </div>
                {userData?.role === 'admin' ? (
                  <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                    <ShieldCheck className="w-6 h-6 text-blue-600" />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  <>
                    <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                      <LayoutDashboard className="w-6 h-6 text-blue-600" />
                      <span>Dashboard</span>
                    </Link>
                    <Link to="/internships" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                      <Briefcase className="w-6 h-6 text-blue-600" />
                      <span>Explore Tracks</span>
                    </Link>
                  </>
                )}
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                  <UserIcon className="w-6 h-6 text-blue-600" />
                  <span>My Profile</span>
                </Link>
                <hr className="border-slate-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 text-lg font-black text-red-500 uppercase tracking-widest"
                >
                  <LogOut className="w-6 h-6" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
