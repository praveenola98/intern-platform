import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db, doc, getDoc, collection, query, where, getDocs } from '../lib/firebase';
import { Loader2, Award, Briefcase, GraduationCap, MapPin, Phone, Mail, ExternalLink, CheckCircle2 } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';

export default function PublicPortfolio() {
  const { userId } = useParams();
  const [userData, setUserData] = useState<any>(null);
  const [completedInternships, setCompletedInternships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      try {
        const userSnap = await getDoc(doc(db, 'users', userId));
        if (userSnap.exists()) {
          setUserData(userSnap.data());
          
          // Fetch completed enrollments
          const q = query(
            collection(db, 'enrollments'),
            where('userId', '==', userId),
            where('paymentStatus', '==', 'verified')
          );
          const enrollSnap = await getDocs(q);
          const enrollments = enrollSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          // Filter for completed ones (where they have a certificate/completed status)
          // In our logic, we add them to user.profile.completedInternships when claimed
          // But let's check the user profile directly for the official list
          const profile = userSnap.data().profile;
          if (profile?.completedInternships) {
            setCompletedInternships(profile.completedInternships);
          }
        }
      } catch (error) {
        console.error('Error fetching portfolio data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  if (!userData) return <div className="text-center py-20 font-bold text-slate-400 text-2xl">User not found.</div>;

  const { profile } = userData;

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      {/* Header / Hero */}
      <div className="bg-white rounded-[3rem] p-12 shadow-xl shadow-blue-50 border border-slate-100 flex flex-col md:flex-row items-center gap-12 text-center md:text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 opacity-50" />
        <div className="w-40 h-40 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] flex items-center justify-center text-white text-6xl font-black shadow-2xl shadow-blue-200 shrink-0 z-10">
          {userData.displayName?.charAt(0) || userData.email.charAt(0)}
        </div>
        <div className="space-y-6 z-10">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-slate-900 tracking-tight">{userData.displayName}</h1>
            <p className="text-xl font-bold text-blue-600 uppercase tracking-widest">{profile?.degree || 'Aspiring Developer'}</p>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-slate-500 font-bold text-sm">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-500" />
              <span>{userData.email}</span>
            </div>
            {profile?.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-500" />
                <span>{profile.phone}</span>
              </div>
            )}
            {profile?.address && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>{profile.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-8">
            <div className="space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Education
              </h3>
              <div className="space-y-1">
                <p className="font-black text-slate-900 leading-tight">{profile?.college || 'Not specified'}</p>
                <p className="text-sm font-bold text-slate-500">{profile?.degree}</p>
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mt-2">Class of {profile?.graduationYear}</p>
              </div>
            </div>

            <div className="space-y-6 pt-8 border-t border-slate-50">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Experience
              </h3>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                {profile?.experience || 'No experience details provided.'}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content - Achievements */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verified Achievements</h2>
            <div className="bg-green-100 text-green-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-3 h-3" />
              {completedInternships.length} Completed
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {completedInternships.length === 0 ? (
              <div className="bg-white rounded-[2.5rem] p-16 text-center border border-dashed border-slate-200">
                <Award className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-bold">No verified internships yet.</p>
              </div>
            ) : (
              completedInternships.map((intern, idx) => (
                <div key={idx} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all group">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                        <Award className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{intern.title}</h3>
                        <div className="flex items-center gap-3">
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                            {intern.domain || 'Development'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {intern.startDate} - {intern.endDate}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-50 text-green-600 text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest border border-green-100">
                      Successfully Completed
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
