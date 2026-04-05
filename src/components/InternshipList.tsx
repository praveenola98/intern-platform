import { useEffect, useState } from 'react';
import { db, collection, getDocs, query, where } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { Briefcase, Code, Database, Globe, ArrowRight, Loader2, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

export default function InternshipList() {
  const [internships, setInternships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const q = query(collection(db, 'internships'), where('active', '==', true));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setInternships(list);
      } catch (error) {
        console.error('Error fetching internships:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInternships();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12 pb-20">
      <div className="bg-white rounded-3xl md:rounded-[3rem] p-8 md:p-20 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-4 md:space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest">
            <Briefcase className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span>Career Tracks</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">Explore Our <span className="text-blue-600">Internship Tracks</span></h1>
          <p className="text-sm md:text-lg text-slate-500 font-medium leading-relaxed">
            Choose a track that matches your skills and career goals. Each program is designed to provide hands-on experience through real-world tasks.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-50 to-transparent -z-0 hidden lg:block" />
      </div>

      {internships.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No internships available right now.</h3>
          <p className="text-slate-500">Check back later or contact admin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {internships.map((internship) => (
            <div
              key={internship.id}
              className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 md:p-8 hover:shadow-md transition-shadow group flex flex-col h-full"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                  internship.category === 'frontend' ? "bg-blue-100 text-blue-600" :
                  internship.category === 'backend' ? "bg-green-100 text-green-600" :
                  "bg-purple-100 text-purple-600"
                )}>
                  {internship.category === 'frontend' ? <Globe className="w-6 h-6" /> :
                   internship.category === 'backend' ? <Database className="w-6 h-6" /> :
                   <Code className="w-6 h-6" />}
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors truncate tracking-tight">{internship.title}</h3>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{internship.category}</span>
                </div>
              </div>
              
              <p className="text-slate-500 font-medium text-sm mb-8 flex-grow leading-relaxed">{internship.description}</p>
              
              <Link
                to={`/enroll/${internship.id}`}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-blue-600 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-slate-100"
              >
                <span>Enroll Now</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
