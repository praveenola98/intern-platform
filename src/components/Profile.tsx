import { auth, db, doc, getDoc } from '../lib/firebase';
import { useEffect, useState } from 'react';
import { User, Phone, MapPin, GraduationCap, Briefcase, Award, Download, ExternalLink, Loader2, Calendar, Mail, Share2, Copy, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, formatDate } from '../lib/utils';
import Certificate from './Certificate';

export default function Profile({ userData }: { userData: any }) {
  const [showCertificate, setShowCertificate] = useState<any>(null);

  if (!userData || !userData.profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const { profile, completedTracks = [] } = userData;
  const [copied, setCopied] = useState(false);

  const portfolioUrl = `${window.location.origin}/portfolio/${userData.uid}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(portfolioUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 md:space-y-10">
      {/* Profile Header / ID Card */}
      <div className="bg-white rounded-3xl md:rounded-[3rem] shadow-2xl shadow-blue-100/50 border border-slate-100 overflow-hidden">
        <div className="h-24 md:h-32 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
          <div className="absolute -bottom-12 md:-bottom-16 left-6 md:left-10 p-1.5 md:p-2 bg-white rounded-2xl md:rounded-[2rem] shadow-xl">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-100 rounded-xl md:rounded-[1.5rem] flex items-center justify-center overflow-hidden">
              <User className="w-12 h-12 md:w-16 md:h-16 text-slate-300" />
            </div>
          </div>
        </div>
        
        <div className="pt-16 md:pt-20 pb-8 md:pb-10 px-6 md:px-10 flex flex-col xl:flex-row justify-between items-start gap-8">
          <div className="space-y-4 w-full">
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">{userData.displayName}</h1>
            <div className="flex flex-wrap gap-3 md:gap-4 text-[10px] md:text-sm font-bold text-slate-400 uppercase tracking-widest">
              <span className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full"><Mail className="w-3.5 h-3.5 md:w-4 md:h-4" /> {userData.email}</span>
              <span className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full"><Phone className="w-3.5 h-3.5 md:w-4 md:h-4" /> {profile.phone}</span>
              <span className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full"><MapPin className="w-3.5 h-3.5 md:w-4 md:h-4" /> {profile.address}</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 w-full sm:w-auto overflow-hidden">
              <div className="px-4 py-2 text-[10px] md:text-xs font-bold text-slate-500 truncate max-w-[150px] md:max-w-[200px]">
                {portfolioUrl}
              </div>
              <button 
                onClick={copyToClipboard}
                className={cn(
                  "p-2 md:p-2.5 rounded-xl transition-all flex items-center gap-2 font-bold text-[10px] md:text-xs shrink-0",
                  copied ? "bg-green-500 text-white" : "bg-white text-slate-900 hover:bg-slate-50 border border-slate-200"
                )}
              >
                {copied ? <Check className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <Copy className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
              <Link 
                to={`/portfolio/${userData.uid}`}
                target="_blank"
                className="p-2 md:p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shrink-0"
              >
                <Share2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Link>
            </div>
            
            <Link 
              to="/profile/edit" 
              className="w-full sm:w-auto bg-slate-900 text-white font-black py-4 px-8 rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-100 flex items-center justify-center gap-2"
            >
              <Briefcase className="w-5 h-5" />
              <span>Edit Profile</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
        {/* Professional Details */}
        <div className="lg:col-span-1 space-y-6 md:space-y-8">
          <div className="bg-white rounded-3xl md:rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm space-y-6 md:space-y-8">
            <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <GraduationCap className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              Education
            </h2>
            <div className="space-y-4 md:space-y-6">
              <div>
                <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">College / University</p>
                <p className="text-sm md:text-base font-bold text-slate-900">{profile.college}</p>
              </div>
              <div>
                <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Degree & Year</p>
                <p className="text-sm md:text-base font-bold text-slate-900">{profile.degree} ({profile.graduationYear})</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl md:rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm space-y-6 md:space-y-8">
            <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <Briefcase className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              Experience
            </h2>
            <p className="text-sm md:text-base text-slate-500 font-medium leading-relaxed">
              {profile.experience || "No experience details provided yet."}
            </p>
          </div>
        </div>

        {/* Completed Internships */}
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Completed Internships</h2>
            <span className="w-fit bg-green-100 text-green-600 text-[8px] md:text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
              {completedTracks.length} Achievements
            </span>
          </div>

          {completedTracks.length === 0 ? (
            <div className="bg-white rounded-3xl md:rounded-[2.5rem] p-12 md:p-20 text-center border border-dashed border-slate-200 space-y-6">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto">
                <Award className="w-8 h-8 md:w-10 md:h-10 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tight">No completions yet</h3>
                <p className="text-sm md:text-base text-slate-500 font-medium max-w-xs mx-auto">Complete your active tracks to see your certificates here!</p>
              </div>
              <Link to="/internships" className="inline-flex items-center gap-2 text-blue-600 font-black uppercase text-[10px] md:text-xs tracking-widest hover:gap-4 transition-all">
                Explore Tracks <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:gap-6">
              {completedTracks.map((track: any) => (
                <div 
                  key={track.id}
                  className="bg-white rounded-2xl md:rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col xl:flex-row justify-between items-center gap-6 md:gap-8 group hover:border-blue-200 transition-all"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-6 w-full">
                    <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                      <Award className="w-7 h-7 md:w-8 md:h-8 text-blue-600" />
                    </div>
                    <div className="space-y-2 text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 md:gap-3">
                        <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tight">{track.title}</h3>
                        <span className="w-fit mx-auto sm:mx-0 bg-green-100 text-green-600 text-[8px] md:text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Successfully Completed</span>
                      </div>
                      <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center sm:justify-start gap-2">
                        <Calendar className="w-3 h-3" /> Completed on {formatDate(track.completedAt)}
                      </p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setShowCertificate(track)}
                    className="w-full xl:w-auto flex items-center justify-center gap-3 bg-slate-900 text-white font-black py-4 px-8 rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-100"
                  >
                    <Award className="w-5 h-5" />
                    <span>View Certificate</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCertificate && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[100] flex items-center justify-center p-2 md:p-4">
          <div className="bg-white rounded-3xl md:rounded-[3rem] p-4 md:p-10 max-w-5xl w-full relative flex flex-col max-h-[95vh]">
            <button 
              onClick={() => setShowCertificate(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-2 md:p-3 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all z-20"
            >
              <X className="w-6 h-6 md:w-8 md:h-8" />
            </button>
            <div className="overflow-auto flex-grow pt-8 md:pt-0">
              <div className="min-w-[800px] origin-top scale-[0.4] sm:scale-[0.6] md:scale-[0.8] lg:scale-100 mx-auto">
                <Certificate 
                  enrollment={showCertificate}
                  user={userData}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
