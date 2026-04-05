import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db, collection, query, where, getDocs } from '../lib/firebase';
import { Loader2, CheckCircle2, XCircle, Award, User, Calendar, Briefcase, ShieldCheck, GraduationCap } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

export default function VerifyCertificate() {
  const location = useLocation();
  const internId = location.pathname.replace('/verify/', '').replace(/\/$/, '');
  const [enrollment, setEnrollment] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const verify = async () => {
      if (!internId) return;
      try {
        const q = query(collection(db, 'enrollments'), where('internId', '==', internId));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
          setError(true);
          setLoading(false);
          return;
        }

        const enData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as any;
        setEnrollment(enData);

        const userSnap = await getDocs(query(collection(db, 'users'), where('uid', '==', enData.userId)));
        if (!userSnap.empty) {
          setUser(userSnap.docs[0].data());
        }
      } catch (err) {
        console.error('Verification error:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [internId]);

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-blue-600" /></div>;

  if (error || !enrollment) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center space-y-8">
        <div className="w-24 h-24 bg-red-50 rounded-3xl flex items-center justify-center mx-auto">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Invalid Certificate</h1>
        <p className="text-slate-500 text-lg font-medium">The certificate ID <span className="font-mono font-bold text-slate-900">{internId}</span> could not be verified in our records.</p>
        <button onClick={() => window.location.href = '/'} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black shadow-xl">Back to Home</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest border border-green-100">
          <ShieldCheck className="w-5 h-5" />
          <span>Authenticity Verified</span>
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Certificate Verification</h1>
        <p className="text-slate-500 text-lg font-medium">This document confirms the successful completion of the internship program.</p>
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-slate-900 p-12 text-white flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl overflow-hidden p-2">
              <img 
                src="https://lh3.googleusercontent.com/d/1je3BPaI6H2ehuikWOVeOUoEJ6UglAkpf" 
                alt="CodeQiro Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
              />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight">{user?.displayName}</h2>
              <p className="text-blue-400 font-bold uppercase tracking-widest text-xs">Verified Intern</p>
            </div>
          </div>
          <div className="text-center md:text-right">
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Internship ID</p>
            <p className="text-2xl font-mono font-black">{enrollment.internId}</p>
          </div>
        </div>

        <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest text-xs border-b border-slate-100 pb-4">Program Details</h3>
            <div className="space-y-6">
              <DetailItem icon={<Briefcase className="w-5 h-5" />} label="Internship Track" value={enrollment.internshipTitle} />
              <DetailItem icon={<GraduationCap className="w-5 h-5" />} label="College / University" value={user?.profile?.college || 'Not Specified'} />
              <DetailItem icon={<Calendar className="w-5 h-5" />} label="Duration" value={enrollment.duration.replace('_', ' ')} />
              <DetailItem icon={<CheckCircle2 className="w-5 h-5" />} label="Status" value="Completed Successfully" color="text-green-600" />
            </div>
          </div>

          <div className="space-y-8">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest text-xs border-b border-slate-100 pb-4">Timeline</h3>
            <div className="space-y-6">
              <DetailItem icon={<Calendar className="w-5 h-5" />} label="Start Date" value={formatDate(enrollment.startDate)} />
              <DetailItem icon={<Calendar className="w-5 h-5" />} label="Completion Date" value={formatDate(enrollment.endDate)} />
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Issued by CodeQiro WebSolution • Official Digital Record</p>
          <div className="flex flex-col items-center scale-75 origin-right">
            <img 
              src="https://lh3.googleusercontent.com/d/1HvPujRGRgr575RRmZZVijHSgSIOYPNjJ" 
              alt="Authorized Signature" 
              className="h-16 w-auto object-contain mb-1"
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
            />
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Authorized Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value, color = "text-slate-900" }: { icon: any, label: string, value: string, color?: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className={cn("text-lg font-black tracking-tight", color)}>{value}</p>
      </div>
    </div>
  );
}
