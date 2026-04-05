import { useEffect, useState } from 'react';
import { db, auth, collection, query, where, onSnapshot, doc, getDoc, addDoc, updateDoc, Timestamp, getDocs } from '../lib/firebase';
import { Loader2, CheckCircle2, Clock, FileCode, AlertCircle, ArrowRight, Award, ExternalLink, QrCode, LogOut, X, Calendar, Megaphone, User as UserIcon, ArrowLeft, LayoutDashboard, Lock } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { differenceInDays, differenceInMinutes } from 'date-fns';
import { Link } from 'react-router-dom';
import Certificate from './Certificate';

export default function InternDashboard() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnrollment, setSelectedEnrollment] = useState<any>(null);
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [tasks, setTasks] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [showCertificate, setShowCertificate] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const fetchProfile = async () => {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
      if (userDoc.exists()) {
        setUserProfile(userDoc.data());
      }
    };
    fetchProfile();

    const q = query(collection(db, 'enrollments'), where('userId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEnrollments(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedEnrollment) return;

    const fetchTasks = async () => {
      const q = query(collection(db, 'tasks'), where('internshipId', '==', selectedEnrollment.internshipId));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setTasks(list.sort((a, b) => a.dayNumber - b.dayNumber));
    };

    const qSub = query(collection(db, 'submissions'), where('enrollmentId', '==', selectedEnrollment.id));
    const unsubSub = onSnapshot(qSub, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSubmissions(list);
    });

    fetchTasks();
    return () => unsubSub();
  }, [selectedEnrollment]);

  useEffect(() => {
    const q = query(collection(db, 'announcements'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const now = new Date();
      const list = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .filter(ann => {
          if (!ann.expiresAt) return true;
          const expiry = ann.expiresAt.toDate ? ann.expiresAt.toDate() : new Date(ann.expiresAt);
          return expiry > now;
        });
      setAnnouncements(list);
    });
    return () => unsubscribe();
  }, []);

  const handleTaskSubmit = async (taskId: string, codeLink: string) => {
    if (!selectedEnrollment || !codeLink) return;
    try {
      await addDoc(collection(db, 'submissions'), {
        enrollmentId: selectedEnrollment.id,
        taskId,
        codeLink,
        status: 'pending',
        submittedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error submitting task:', error);
    }
  };

  const completeInternship = async () => {
    if (!selectedEnrollment || !auth.currentUser) return;
    setIsCompleting(true);
    try {
      // 1. Update Enrollment
      await updateDoc(doc(db, 'enrollments', selectedEnrollment.id), {
        status: 'completed',
        completedAt: Timestamp.now()
      });

      // Automatic Notification
      await addDoc(collection(db, 'notifications'), {
        userId: auth.currentUser.uid,
        title: 'Internship Completed! 🎓',
        message: `Congratulations! You have successfully completed the ${selectedEnrollment.internshipTitle} track. Your certificate is ready!`,
        type: 'completion',
        read: false,
        createdAt: Timestamp.now()
      });

      // 2. Update User Profile
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const completedTracks = userData.completedTracks || [];
        const alreadyCompleted = completedTracks.some((t: any) => t.id === selectedEnrollment.internshipId);
        
        if (!alreadyCompleted) {
          await updateDoc(userRef, {
            completedTracks: [...completedTracks, {
              id: selectedEnrollment.internshipId,
              title: selectedEnrollment.internshipTitle,
              internshipTitle: selectedEnrollment.internshipTitle,
              duration: selectedEnrollment.duration,
              internId: selectedEnrollment.internId,
              completedAt: Timestamp.now(),
              enrollmentId: selectedEnrollment.id
            }]
          });
        }
      }
      
      setShowCertificate(true);
    } catch (error) {
      console.error('Error completing internship:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  const handleEnrollmentClick = (en: any) => {
    setSelectedEnrollment(en);
    setView('detail');
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  if (enrollments.length === 0) {
    return (
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-16 text-center max-w-2xl mx-auto">
        <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
          <Award className="w-10 h-10 text-blue-600" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">No Active Internships</h2>
        <p className="text-slate-500 mb-10 font-medium">You haven't enrolled in any internships yet. Start your journey today!</p>
        <Link to="/internships" className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl shadow-blue-100">
          <span>Explore Internships</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  const getSafeDate = (date: any) => {
    if (!date) return new Date();
    let d: Date;
    if (date instanceof Date) {
      d = date;
    } else if (typeof date === 'object' && date.toDate) {
      d = date.toDate();
    } else {
      d = new Date(date);
    }
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const isMinutes = selectedEnrollment?.duration?.includes('minutes');
  
  const currentUnit = selectedEnrollment?.startDate && selectedEnrollment?.paymentStatus === 'verified'
    ? (isMinutes 
        ? differenceInMinutes(new Date(), getSafeDate(selectedEnrollment.startDate)) + 1
        : differenceInDays(new Date(), getSafeDate(selectedEnrollment.startDate)) + 1)
    : 0;

  const isInternshipStarted = currentUnit >= 1;
  const unitsUntilStart = selectedEnrollment?.startDate 
    ? (isMinutes 
        ? differenceInMinutes(getSafeDate(selectedEnrollment.startDate), new Date())
        : differenceInDays(getSafeDate(selectedEnrollment.startDate), new Date()))
    : 0;

  const getTaskStatus = (taskId: string) => {
    const sub = submissions.find(s => s.taskId === taskId);
    return sub ? sub.status : 'not_submitted';
  };

  const allTasksApproved = tasks.length > 0 && tasks.every(task => getTaskStatus(task.id) === 'approved');

  const completedTasks = tasks.filter(t => getTaskStatus(t.id) === 'approved').length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  const getDurationInUnits = (duration: string) => {
    if (!duration) return 30;
    const match = duration.match(/(\d+)/);
    return match ? parseInt(match[0]) : 30;
  };

  const durationInUnits = getDurationInUnits(selectedEnrollment?.duration);
  const isTimeUp = currentUnit > durationInUnits;
  const isFullyApproved = tasks.length > 0 && tasks.every(task => getTaskStatus(task.id) === 'approved');
  const canComplete = isTimeUp && isFullyApproved;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {view === 'list' ? (
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">My Internships 🎓</h1>
              <p className="text-slate-500 font-medium">Select an internship to view your tasks and progress.</p>
            </div>
            <Link to="/profile" className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-600 px-6 py-3 rounded-2xl text-sm font-black transition-all border border-slate-100 shadow-sm">
              <UserIcon className="w-5 h-5" />
              <span>My Profile</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((en) => (
              <button
                key={en.id}
                onClick={() => handleEnrollmentClick(en)}
                className="group bg-white p-8 rounded-[2.5rem] border border-slate-100 hover:border-blue-200 transition-all text-left flex flex-col gap-6 shadow-sm hover:shadow-xl hover:shadow-blue-50/50 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
                
                <div className="space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest",
                      en.status === 'completed' ? "bg-blue-100 text-blue-600" :
                      en.paymentStatus === 'verified' ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"
                    )}>
                      {en.status === 'completed' ? 'Completed' : en.paymentStatus === 'verified' ? 'Active' : 'Pending Verification'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 font-mono">{en.internId}</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">{en.internshipTitle}</h3>
                </div>

                <div className="flex items-center justify-between mt-auto relative">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">{en.duration}</span>
                  </div>
                  <div className="w-10 h-10 bg-slate-50 group-hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all group-hover:translate-x-1">
                    <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white" />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {announcements.length > 0 && (
            <div className="space-y-6 pt-10 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <Megaphone className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase text-sm tracking-[0.2em] text-slate-400">Latest Announcements</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {announcements.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis()).slice(0, 2).map((ann) => (
                  <div key={ann.id} className={cn(
                    "p-6 rounded-[2rem] border flex items-start gap-5 transition-all",
                    ann.type === 'info' ? "bg-blue-50/50 border-blue-100 text-blue-900" :
                    ann.type === 'warning' ? "bg-amber-50/50 border-amber-100 text-amber-900" :
                    "bg-green-50/50 border-green-100 text-green-900"
                  )}>
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                      ann.type === 'info' ? "bg-blue-100 text-blue-600" :
                      ann.type === 'warning' ? "bg-amber-100 text-amber-600" :
                      "bg-green-100 text-green-600"
                    )}>
                      <Megaphone className="w-6 h-6" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-black text-base tracking-tight">{ann.title}</h4>
                      <p className="text-sm font-medium opacity-80 leading-relaxed">{ann.message}</p>
                      <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest">{formatDate(ann.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          <button 
            onClick={() => setView('list')}
            className="group flex items-center gap-3 text-slate-500 hover:text-blue-600 font-black text-sm uppercase tracking-widest transition-all"
          >
            <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center group-hover:border-blue-200 group-hover:bg-blue-50 transition-all">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span>Back to All Internships</span>
          </button>

          {selectedEnrollment?.paymentStatus === 'pending' ? (
            <div className="bg-white border border-slate-100 rounded-[3rem] p-12 md:p-24 text-center space-y-8 shadow-sm max-w-4xl mx-auto">
              <div className="w-24 h-24 bg-amber-50 rounded-[2rem] flex items-center justify-center mx-auto animate-pulse">
                <Clock className="w-12 h-12 text-amber-500" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">Verification in Progress</h2>
                <p className="text-lg text-slate-500 max-w-xl mx-auto font-medium leading-relaxed">
                  Our team is currently verifying your payment for <span className="text-blue-600 font-black">{selectedEnrollment.internshipTitle}</span>.
                </p>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 inline-block text-left">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <QrCode className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Payment Details</span>
                </div>
                <p className="text-sm font-bold text-slate-600 mb-1">Transaction ID (UTR):</p>
                <p className="font-mono text-lg font-black text-slate-900 break-all">{selectedEnrollment.utr}</p>
                <div className="mt-6 flex items-center gap-3 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl border border-amber-100">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Verification usually takes 24-48 hours</span>
                </div>
              </div>
            </div>
          ) : selectedEnrollment && (
            <div className="space-y-10">
              {/* Header */}
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-12 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-10">
                <div className="space-y-8 flex-grow w-full">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-blue-100">Active Track</span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {selectedEnrollment.internId}</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">{selectedEnrollment.internshipTitle}</h1>
                    <div className="flex flex-wrap gap-4 text-xs font-black text-slate-400 uppercase tracking-widest">
                      <span className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                        <Clock className="w-4 h-4 text-blue-600" /> 
                        {isInternshipStarted ? `${isMinutes ? 'Min' : 'Day'} ${currentUnit}` : `Starts in ${unitsUntilStart} ${isMinutes ? 'mins' : 'days'}`}
                      </span>
                      <span className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                        <Award className="w-4 h-4 text-blue-600" /> 
                        {selectedEnrollment.duration}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest">
                      <span>Course Progress</span>
                      <span className="text-blue-600">{completedTasks} / {tasks.length} Tasks Done</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-1000 shadow-sm" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                {canComplete && selectedEnrollment.status !== 'completed' && (
                  <div className="flex flex-col items-center gap-4 w-full xl:w-auto p-8 bg-green-50 rounded-[2rem] border border-green-100">
                    <Award className="w-12 h-12 text-green-600" />
                    <div className="text-center">
                      <h4 className="text-lg font-black text-slate-900">Track Completed!</h4>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Your certificate is ready</p>
                    </div>
                    <button
                      onClick={completeInternship}
                      disabled={isCompleting}
                      className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl shadow-blue-100 disabled:opacity-50"
                    >
                      {isCompleting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Award className="w-6 h-6" />}
                      <span>Claim Certificate</span>
                    </button>
                  </div>
                )}

                {selectedEnrollment.status === 'completed' && (
                  <div className="flex flex-col items-center gap-4 w-full xl:w-auto p-8 bg-blue-50 rounded-[2rem] border border-blue-100">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                      <Award className="w-8 h-8 text-blue-600" />
                    </div>
                    <div className="text-center">
                      <h4 className="text-lg font-black text-slate-900">Certified Intern</h4>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Download your achievement</p>
                    </div>
                    <button
                      onClick={() => setShowCertificate(true)}
                      className="w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-blue-600 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl shadow-slate-100"
                    >
                      <Award className="w-6 h-6" />
                      <span>View Certificate</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Tasks Section */}
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4">
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-6 h-6 text-blue-600" />
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Curriculum Tasks</h2>
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                    Auto-unlocks every {isMinutes ? 'minute' : '5 days'}
                  </div>
                </div>

                {!isInternshipStarted ? (
                  <div className="bg-blue-50 border border-blue-100 rounded-[3rem] p-16 md:p-24 text-center space-y-8 max-w-4xl mx-auto">
                    <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center mx-auto shadow-sm">
                      <Calendar className="w-12 h-12 text-blue-600" />
                    </div>
                    <div className="space-y-4">
                      <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Internship Starts Soon</h2>
                      <p className="text-lg text-slate-500 max-w-md mx-auto font-medium leading-relaxed">
                        Your journey begins on <span className="font-black text-blue-600">{formatDate(selectedEnrollment.startDate)}</span>.
                        The first task will unlock automatically.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-8">
                    {tasks.length === 0 ? (
                      <div className="bg-white rounded-[3rem] p-24 text-center text-slate-400 border border-dashed border-slate-200 font-black text-xl">
                        Curriculum is being finalized. Check back soon!
                      </div>
                    ) : (
                      tasks.map((task) => {
                        const isLocked = currentUnit < task.dayNumber;
                        const status = getTaskStatus(task.id);
                        const submission = submissions.find(s => s.taskId === task.id);

                        return (
                          <div
                            key={task.id}
                            className={cn(
                              "group relative bg-white rounded-[2.5rem] border p-8 md:p-12 transition-all overflow-hidden",
                              isLocked ? "opacity-60 grayscale border-slate-100" : "border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-50/50"
                            )}
                          >
                            {!isLocked && (
                              <div className="absolute top-0 left-0 w-2 h-full bg-blue-600 rounded-full" />
                            )}
                            <div className="flex flex-col xl:flex-row justify-between gap-12">
                              <div className="space-y-8 flex-grow">
                                <div className="flex items-center gap-6">
                                  <div className={cn(
                                    "w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg transition-transform group-hover:scale-110",
                                    isLocked ? "bg-slate-100 text-slate-400" : "bg-blue-600 text-white shadow-blue-100"
                                  )}>
                                    {task.dayNumber}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-3">
                                      <span className="text-xs font-black text-blue-600 uppercase tracking-widest">{isMinutes ? 'Minute' : 'Day'} {task.dayNumber}</span>
                                      {status === 'approved' && <span className="bg-green-100 text-green-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Completed</span>}
                                    </div>
                                    <h3 className="font-black text-2xl md:text-3xl text-slate-900 tracking-tight mt-1">{task.title}</h3>
                                  </div>
                                </div>
                                <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed max-w-4xl">{task.description}</p>
                              </div>

                              <div className="shrink-0 flex flex-col justify-center w-full xl:w-80">
                                {isLocked ? (
                                  <div className="flex flex-col items-center gap-4 text-slate-400 font-black text-xs uppercase tracking-widest bg-slate-50 p-8 rounded-3xl border border-slate-100">
                                    <Lock className="w-8 h-8 opacity-50" />
                                    <div className="text-center">
                                      <span>Unlocks in</span>
                                      <p className="text-lg text-slate-600 mt-1">{task.dayNumber - currentUnit} {isMinutes ? 'mins' : 'days'}</p>
                                    </div>
                                  </div>
                                ) : status === 'not_submitted' ? (
                                  <TaskSubmissionForm onLinkSubmit={(link) => handleTaskSubmit(task.id, link)} />
                                ) : (
                                  <div className={cn(
                                    "flex flex-col gap-4 p-8 rounded-3xl border transition-all",
                                    status === 'approved' ? "bg-green-50 text-green-600 border-green-100" :
                                    status === 'rejected' ? "bg-red-50 text-red-600 border-red-100" :
                                    "bg-blue-50 text-blue-600 border-blue-100"
                                  )}>
                                    <div className="flex items-center gap-4">
                                      <div className={cn(
                                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                                        status === 'approved' ? "bg-green-600 text-white" :
                                        status === 'rejected' ? "bg-red-600 text-white" :
                                        "bg-blue-600 text-white"
                                      )}>
                                        {status === 'approved' ? <CheckCircle2 className="w-6 h-6" /> :
                                         status === 'rejected' ? <AlertCircle className="w-6 h-6" /> :
                                         <Loader2 className="w-6 h-6 animate-spin" />}
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Submission Status</span>
                                        <span className="text-lg font-black">{status === 'pending' ? 'Under Review' : status.charAt(0).toUpperCase() + status.slice(1)}</span>
                                      </div>
                                    </div>
                                    {submission?.codeLink && (
                                      <a 
                                        href={submission.codeLink} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        className="flex items-center justify-center gap-2 w-full py-3 bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition-all shadow-sm border border-slate-100 font-black text-xs uppercase tracking-widest"
                                      >
                                        <ExternalLink className="w-4 h-4" />
                                        <span>View Submission</span>
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {showCertificate && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] p-6 md:p-12 max-w-6xl w-full relative flex flex-col max-h-[95vh] shadow-2xl">
            <button 
              onClick={() => setShowCertificate(false)}
              className="absolute top-6 right-6 md:top-10 md:right-10 p-3 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all z-20 shadow-sm"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="overflow-auto flex-grow rounded-2xl">
              <div className="min-w-[1000px] origin-top scale-[0.35] sm:scale-[0.5] md:scale-[0.7] lg:scale-[0.9] xl:scale-100 mx-auto py-10">
                <Certificate enrollment={selectedEnrollment} user={userProfile || auth.currentUser} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskSubmissionForm({ onLinkSubmit }: { onLinkSubmit: (link: string) => Promise<void> }) {
  const [link, setLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!link) return;
    setIsSubmitting(true);
    try {
      await onLinkSubmit(link);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        placeholder="GitHub Repository Link"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm"
      />
      <button
        onClick={handleSubmit}
        disabled={!link || isSubmitting}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-black py-3 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100"
      >
        {isSubmitting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <FileCode className="w-5 h-5" />
        )}
        <span>{isSubmitting ? 'Submitting...' : 'Submit Task'}</span>
      </button>
    </div>
  );
}
