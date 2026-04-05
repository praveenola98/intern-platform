import { useEffect, useState } from 'react';
import { db, collection, query, where, onSnapshot, doc, updateDoc, addDoc, getDocs, Timestamp, deleteDoc, getDoc } from '../lib/firebase';
import { Loader2, CheckCircle2, XCircle, Users, Briefcase, CreditCard, FileCode, Plus, Search, ExternalLink, Calendar, Trash2, LayoutDashboard, Settings, Megaphone, Mail, GraduationCap, ChevronRight, ArrowLeft, Clock } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, internships: 0, enrollments: 0 });
  const [pendingEnrollments, setPendingEnrollments] = useState<any[]>([]);
  const [activeEnrollments, setActiveEnrollments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('payments');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [submissionSearch, setSubmissionSearch] = useState('');
  const [selectedInternshipForSubmissions, setSelectedInternshipForSubmissions] = useState<any>(null);
  const [selectedTaskForSubmissions, setSelectedTaskForSubmissions] = useState<any>(null);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (s) => {
      setStats(prev => ({ ...prev, users: s.size }));
      setUsers(s.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubInternships = onSnapshot(collection(db, 'internships'), (s) => {
      setStats(prev => ({ ...prev, internships: s.size }));
      setInternships(s.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubEnrollments = onSnapshot(collection(db, 'enrollments'), (s) => {
      setStats(prev => ({ ...prev, enrollments: s.size }));
      const list = s.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setPendingEnrollments(list.filter(e => e.paymentStatus === 'pending'));
      setActiveEnrollments(list.filter(e => e.paymentStatus === 'verified'));
    });
    const unsubSubmissions = onSnapshot(collection(db, 'submissions'), (s) => {
      setSubmissions(s.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubTasks = onSnapshot(collection(db, 'tasks'), (s) => {
      setTasks(s.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubAnnouncements = onSnapshot(collection(db, 'announcements'), (s) => {
      setAnnouncements(s.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    setLoading(false);
    return () => {
      unsubUsers();
      unsubInternships();
      unsubEnrollments();
      unsubSubmissions();
      unsubTasks();
      unsubAnnouncements();
    };
  }, []);

  const verifyPayment = async (enrollmentId: string, status: 'verified' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'enrollments', enrollmentId), {
        paymentStatus: status
      });

      // Automatic Notification
      const enrollment = [...pendingEnrollments, ...activeEnrollments].find(e => e.id === enrollmentId);
      if (enrollment) {
        await addDoc(collection(db, 'notifications'), {
          userId: enrollment.userId,
          title: status === 'verified' ? 'Payment Verified! ✅' : 'Payment Rejected ❌',
          message: status === 'verified' 
            ? `Your payment for ${enrollment.internshipTitle} has been verified. You can now start your tasks!`
            : `Your payment for ${enrollment.internshipTitle} was rejected. Please contact support.`,
          type: 'payment',
          read: false,
          createdAt: Timestamp.now()
        });
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
    }
  };

  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean, title: string, message: string, onConfirm: () => void } | null>(null);

  const reviewSubmission = async (submissionId: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'submissions', submissionId), {
        status
      });

      // Automatic Notification
      const submission = submissions.find(s => s.id === submissionId);
      if (submission) {
        const enrollmentDoc = await getDoc(doc(db, 'enrollments', submission.enrollmentId));
        if (enrollmentDoc.exists()) {
          const enrollment = enrollmentDoc.data();
          await addDoc(collection(db, 'notifications'), {
            userId: enrollment.userId,
            title: status === 'approved' ? 'Task Approved! 🌟' : 'Task Needs Revision 📝',
            message: status === 'approved'
              ? `Great job! Your submission has been approved.`
              : `Your submission needs some changes. Please check the feedback and resubmit.`,
            type: 'approval',
            read: false,
            createdAt: Timestamp.now()
          });
        }
      }
    } catch (error) {
      console.error('Error reviewing submission:', error);
    }
  };

  useEffect(() => {
    setSelectedInternshipForSubmissions(null);
    setSelectedTaskForSubmissions(null);
  }, [activeTab]);

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <>
      <div className="space-y-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Sidebar Navigation */}
        <div className="lg:w-72 shrink-0 space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Panel</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Management Console</p>
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-1.5">
            {[
              { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" />, count: pendingEnrollments.length },
              { id: 'enrollments', label: 'Active Interns', icon: <Users className="w-4 h-4" />, count: activeEnrollments.length },
              { id: 'users', label: 'User Directory', icon: <Users className="w-4 h-4" />, count: users.length },
              { id: 'tasks', label: 'Pending Tasks', icon: <FileCode className="w-4 h-4" />, count: submissions.filter(s => s.status === 'pending').length },
              { id: 'all-submissions', label: 'All Submissions', icon: <LayoutDashboard className="w-4 h-4" />, count: submissions.filter(s => s.status === 'approved').length },
              { id: 'internships', label: 'Internship Tracks', icon: <Briefcase className="w-4 h-4" />, count: internships.length },
              { id: 'announcements', label: 'Announcements', icon: <Megaphone className="w-4 h-4" />, count: announcements.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full px-5 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-between group",
                  activeTab === tab.id 
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-100" 
                    : "text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-100"
                )}
              >
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "p-2 rounded-xl transition-colors",
                    activeTab === tab.id ? "bg-white/20" : "bg-slate-100 group-hover:bg-blue-50 group-hover:text-blue-600"
                  )}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </div>
                {tab.count > 0 && (
                  <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-lg font-black",
                    activeTab === tab.id ? "bg-white/20 text-white" : "bg-blue-100 text-blue-600"
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-100">
            <AddInternshipModal />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-grow space-y-10">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
            <StatCard icon={<Users className="w-6 h-6" />} label="Total Users" value={stats.users} color="blue" />
            <StatCard icon={<Briefcase className="w-6 h-6" />} label="Tracks" value={stats.internships} color="purple" />
            <StatCard icon={<CreditCard className="w-6 h-6" />} label="Enrollments" value={stats.enrollments} color="green" />
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-6 md:p-10 min-h-[600px]">
        {activeTab === 'payments' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Payment Verifications</h2>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full">
                {pendingEnrollments.length} Pending Requests
              </span>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {pendingEnrollments.length === 0 ? (
                <EmptyState icon={<CreditCard className="w-12 h-12" />} title="All payments verified" />
              ) : (
                pendingEnrollments.map((en) => {
                  const user = users.find(u => u.uid === en.userId);
                  return (
                    <div key={en.id} className="group relative bg-slate-50/30 border border-slate-100 rounded-[2rem] p-6 md:p-8 hover:border-blue-200 hover:bg-white transition-all">
                      <div className="flex flex-col xl:flex-row gap-8">
                        <div className="flex-grow space-y-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100">
                              {en.internshipTitle.charAt(0)}
                            </div>
                            <div>
                              <h3 className="font-black text-xl text-slate-900 tracking-tight">{en.internshipTitle}</h3>
                              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">₹{en.amount} • {en.duration.replace('_', ' ')}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intern Details</p>
                              <button onClick={() => setSelectedUser(user)} className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors truncate block w-full text-left">
                                {user?.displayName || user?.email}
                              </button>
                            </div>
                            <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">UTR Number</p>
                              <p className="text-sm font-mono font-black text-blue-600 break-all">{en.utr}</p>
                            </div>
                          </div>
                        </div>

                        <div className="xl:w-72 flex flex-col gap-3 justify-center">
                          <a 
                            href={en.screenshotUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-sm font-black hover:bg-blue-600 transition-all shadow-xl shadow-slate-100"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>View Screenshot</span>
                          </a>
                          <div className="flex gap-3">
                            <button 
                              onClick={() => verifyPayment(en.id, 'rejected')} 
                              className="flex-1 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-4 py-3.5 rounded-2xl text-sm font-black transition-all border border-red-100"
                            >
                              Reject
                            </button>
                            <button 
                              onClick={() => verifyPayment(en.id, 'verified')} 
                              className="flex-1 bg-green-50 text-green-600 hover:bg-green-600 hover:text-white px-4 py-3.5 rounded-2xl text-sm font-black transition-all border border-green-100"
                            >
                              Verify
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'enrollments' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Active Interns</h2>
              <div className="flex items-center gap-2 bg-green-50 text-green-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{activeEnrollments.length} Active Tracks</span>
              </div>
            </div>

            <div className="overflow-x-auto -mx-6 md:-mx-10">
              <div className="inline-block min-w-full align-middle px-6 md:px-10">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                      <th className="pb-4 px-6">Intern ID</th>
                      <th className="pb-4 px-6">Intern Name</th>
                      <th className="pb-4 px-6">Track</th>
                      <th className="pb-4 px-6">Start Date</th>
                      <th className="pb-4 px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {activeEnrollments.map((en) => {
                      const user = users.find(u => u.uid === en.userId);
                      return (
                        <tr key={en.id} className="group">
                          <td className="py-4 px-6 bg-slate-50/50 rounded-l-2xl font-mono font-black text-blue-600 group-hover:bg-blue-50 transition-colors">{en.internId}</td>
                          <td className="py-4 px-6 bg-slate-50/50 group-hover:bg-blue-50 transition-colors">
                            <button onClick={() => setSelectedUser(user)} className="font-bold text-slate-900 hover:text-blue-600 hover:underline">
                              {user?.displayName || user?.email}
                            </button>
                          </td>
                          <td className="py-4 px-6 bg-slate-50/50 group-hover:bg-blue-50 transition-colors font-bold text-slate-900">{en.internshipTitle}</td>
                          <td className="py-4 px-6 bg-slate-50/50 group-hover:bg-blue-50 transition-colors text-slate-500 font-medium">{formatDate(en.startDate)}</td>
                          <td className="py-4 px-6 bg-slate-50/50 rounded-r-2xl group-hover:bg-blue-50 transition-colors text-right sm:text-left">
                            <span className="bg-green-100 text-green-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Active</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-slate-900">All Registered Users</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((user) => (
                <div 
                  key={user.id} 
                  onClick={() => setSelectedUser(user)}
                  className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 hover:border-blue-200 hover:bg-white transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-xl group-hover:scale-110 transition-transform">
                      {user.displayName?.charAt(0) || user.email.charAt(0)}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-900 truncate max-w-[150px]">{user.displayName || 'No Name'}</h3>
                      <p className="text-xs font-medium text-slate-500 truncate max-w-[150px]">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className={cn(
                      "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                      user.role === 'admin' ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
                    )}>
                      {user.role}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {activeEnrollments.filter(e => e.userId === user.uid).length} Tracks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Pending Task Submissions</h2>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full">
                {submissions.filter(s => s.status === 'pending').length} Submissions
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {submissions.filter(s => s.status === 'pending').length === 0 ? (
                <EmptyState icon={<FileCode className="w-12 h-12" />} title="All tasks reviewed" />
              ) : (
                submissions.filter(s => s.status === 'pending').map((sub) => {
                  const enrollment = [...pendingEnrollments, ...activeEnrollments].find(e => e.id === sub.enrollmentId);
                  const user = users.find(u => u.uid === enrollment?.userId);
                  const task = tasks.find(t => t.id === sub.taskId);
                  return (
                    <div key={sub.id} className="group relative bg-slate-50/30 border border-slate-100 rounded-[2rem] p-6 md:p-8 hover:border-blue-200 hover:bg-white transition-all">
                      <div className="flex flex-col xl:flex-row gap-8">
                        <div className="flex-grow space-y-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-100">
                              <FileCode className="w-7 h-7" />
                            </div>
                            <div>
                              <h3 className="font-black text-xl text-slate-900 tracking-tight">{task?.title || 'Unknown Task'}</h3>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{enrollment?.internshipTitle}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intern</p>
                              <button onClick={() => setSelectedUser(user)} className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors truncate block w-full text-left">
                                {user?.displayName || user?.email}
                              </button>
                            </div>
                            <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intern ID</p>
                              <p className="text-sm font-mono font-black text-blue-600">{enrollment?.internId}</p>
                            </div>
                            <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submitted</p>
                              <p className="text-sm font-bold text-slate-900">{formatDate(sub.submittedAt)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="xl:w-72 flex flex-col gap-3 justify-center">
                          <a 
                            href={sub.codeLink} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3.5 rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>View Work</span>
                          </a>
                          <div className="flex gap-3">
                            <button 
                              onClick={() => reviewSubmission(sub.id, 'rejected')} 
                              className="flex-1 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-4 py-3.5 rounded-2xl text-sm font-black transition-all border border-red-100"
                            >
                              Reject
                            </button>
                            <button 
                              onClick={() => reviewSubmission(sub.id, 'approved')} 
                              className="flex-1 bg-green-50 text-green-600 hover:bg-green-600 hover:text-white px-4 py-3.5 rounded-2xl text-sm font-black transition-all border border-green-100"
                            >
                              Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'all-submissions' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                {(selectedInternshipForSubmissions || selectedTaskForSubmissions) && (
                  <button 
                    onClick={() => {
                      if (selectedTaskForSubmissions) setSelectedTaskForSubmissions(null);
                      else setSelectedInternshipForSubmissions(null);
                    }}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-all"
                  >
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                  </button>
                )}
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {!selectedInternshipForSubmissions ? 'Select Internship Track' : 
                     !selectedTaskForSubmissions ? `Tasks: ${selectedInternshipForSubmissions.title}` :
                     `Submissions: ${selectedTaskForSubmissions.title}`}
                  </h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    {!selectedInternshipForSubmissions ? 'Browse all tracks to view data' :
                     !selectedTaskForSubmissions ? 'Select a task to see submissions' :
                     `Viewing all approved submissions for this task`}
                  </p>
                </div>
              </div>
              
              {!selectedTaskForSubmissions && (
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search..." 
                    value={submissionSearch}
                    onChange={(e) => setSubmissionSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
                  />
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Level 1: Internship Selection */}
              {!selectedInternshipForSubmissions && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {internships
                    .filter(i => i.title.toLowerCase().includes(submissionSearch.toLowerCase()))
                    .map(internship => (
                      <button
                        key={internship.id}
                        onClick={() => setSelectedInternshipForSubmissions(internship)}
                        className="p-8 bg-white border border-slate-100 rounded-[2rem] hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50/50 transition-all text-left group relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                          <ChevronRight className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                          <Briefcase className="w-7 h-7" />
                        </div>
                        <h3 className="font-black text-xl text-slate-900 mb-2 tracking-tight">{internship.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg">{internship.category}</span>
                          <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-lg">
                            {tasks.filter(t => t.internshipId === internship.id).length} Tasks
                          </span>
                        </div>
                      </button>
                    ))}
                </div>
              )}

              {/* Level 2: Task Selection */}
              {selectedInternshipForSubmissions && !selectedTaskForSubmissions && (
                <div className="grid grid-cols-1 gap-4">
                  {tasks
                    .filter(t => t.internshipId === selectedInternshipForSubmissions.id)
                    .filter(t => t.title.toLowerCase().includes(submissionSearch.toLowerCase()))
                    .map((task, index) => (
                      <button
                        key={task.id}
                        onClick={() => setSelectedTaskForSubmissions(task)}
                        className="p-6 bg-white border border-slate-100 rounded-3xl hover:border-blue-200 transition-all flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-6">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors font-black">
                            {index + 1}
                          </div>
                          <div className="text-left">
                            <h4 className="font-bold text-slate-900">{task.title}</h4>
                            <p className="text-xs font-medium text-slate-500 line-clamp-1">{task.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-full">
                            {submissions.filter(s => s.taskId === task.id && s.status === 'approved').length} Submissions
                          </span>
                          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-600 transition-all" />
                        </div>
                      </button>
                    ))}
                  {tasks.filter(t => t.internshipId === selectedInternshipForSubmissions.id).length === 0 && (
                    <EmptyState icon={<FileCode className="w-12 h-12" />} title="No tasks added to this track yet" />
                  )}
                </div>
              )}

              {/* Level 3: Submission List */}
              {selectedTaskForSubmissions && (
                <div className="grid grid-cols-1 gap-4">
                  {submissions
                    .filter(s => s.taskId === selectedTaskForSubmissions.id && s.status === 'approved')
                    .map(sub => {
                      const enrollment = [...activeEnrollments, ...pendingEnrollments].find(e => e.id === sub.enrollmentId);
                      const user = users.find(u => u.uid === enrollment?.userId);
                      return (
                        <div key={sub.id} className="p-6 bg-white border border-slate-100 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                              <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900">{user?.displayName || user?.email}</h4>
                              <p className="text-xs font-medium text-slate-500">
                                Intern ID: <span className="text-blue-600 font-bold">{enrollment?.internId}</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right hidden md:block">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Approved On</p>
                              <p className="text-xs font-bold text-slate-900">{formatDate(sub.submittedAt)}</p>
                            </div>
                            <a 
                              href={sub.codeLink} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-slate-100"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>View Code</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  {submissions.filter(s => s.taskId === selectedTaskForSubmissions.id && s.status === 'approved').length === 0 && (
                    <EmptyState icon={<FileCode className="w-12 h-12" />} title="No approved submissions for this task yet" />
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'internships' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Internship Tracks</h2>
              <div className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{internships.length} Available Tracks</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {internships.map((internship) => (
                <div key={internship.id} className="group relative p-8 border border-slate-100 rounded-[2.5rem] flex flex-col gap-6 bg-slate-50/30 hover:bg-white hover:border-blue-200 transition-all shadow-sm hover:shadow-xl hover:shadow-blue-50/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                          <Briefcase className="w-6 h-6" />
                        </div>
                        <h3 className="font-black text-xl text-slate-900 tracking-tight">{internship.title}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{internship.category}</span>
                        <span className="bg-slate-100 text-slate-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{internship.duration?.replace('_', ' ') || '30 Days'}</span>
                        <span className="bg-green-100 text-green-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">₹{internship.fee || 0}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setConfirmDialog({
                          isOpen: true,
                          title: 'Delete Internship Track?',
                          message: `This will permanently remove "${internship.title}" and all associated tasks, enrollments, and submissions.`,
                          onConfirm: async () => {
                            try {
                              const tasksQuery = query(collection(db, 'tasks'), where('internshipId', '==', internship.id));
                              const tasksSnapshot = await getDocs(tasksQuery);
                              const taskDeletes = tasksSnapshot.docs.map(d => deleteDoc(doc(db, 'tasks', d.id)));
                              
                              const enrollmentsQuery = query(collection(db, 'enrollments'), where('internshipId', '==', internship.id));
                              const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
                              const enrollmentDeletes = enrollmentsSnapshot.docs.map(d => deleteDoc(doc(db, 'enrollments', d.id)));
                              
                              const enrollmentIds = enrollmentsSnapshot.docs.map(d => d.id);
                              let submissionDeletes: Promise<void>[] = [];
                              if (enrollmentIds.length > 0) {
                                for (let i = 0; i < enrollmentIds.length; i += 10) {
                                  const chunk = enrollmentIds.slice(i, i + 10);
                                  const submissionsQuery = query(collection(db, 'submissions'), where('enrollmentId', 'in', chunk));
                                  const submissionsSnapshot = await getDocs(submissionsQuery);
                                  submissionDeletes.push(...submissionsSnapshot.docs.map(d => deleteDoc(doc(db, 'submissions', d.id))));
                                }
                              }

                              await Promise.all([...taskDeletes, ...enrollmentDeletes, ...submissionDeletes]);
                              await deleteDoc(doc(db, 'internships', internship.id));
                              setConfirmDialog(null);
                            } catch (error) {
                              console.error("Error during cascade delete:", error);
                              setConfirmDialog(null);
                            }
                          }
                        });
                      }} 
                      className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-3">{internship.description}</p>
                  
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {activeEnrollments.filter(e => e.internshipId === internship.id).length} Active Interns
                    </span>
                    <AddTaskModal internship={internship} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Platform Announcements</h2>
              <AddAnnouncementModal />
            </div>

            <div className="grid grid-cols-1 gap-6">
              {announcements.length === 0 ? (
                <EmptyState icon={<Megaphone className="w-12 h-12" />} title="No active announcements" />
              ) : (
                announcements.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis()).map((ann) => (
                  <div key={ann.id} className={cn(
                    "group relative p-6 md:p-10 rounded-[2.5rem] border flex flex-col md:flex-row items-center justify-between gap-8 transition-all",
                    ann.type === 'info' ? "bg-blue-50/30 border-blue-100 hover:bg-white hover:border-blue-200" :
                    ann.type === 'warning' ? "bg-amber-50/30 border-amber-100 hover:bg-white hover:border-amber-200" :
                    "bg-green-50/30 border-green-100 hover:bg-white hover:border-green-200"
                  )}>
                    <div className="flex items-center gap-6 flex-grow">
                      <div className={cn(
                        "w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
                        ann.type === 'info' ? "bg-blue-600 text-white shadow-blue-100" :
                        ann.type === 'warning' ? "bg-amber-500 text-white shadow-amber-100" :
                        "bg-green-600 text-white shadow-green-100"
                      )}>
                        <Megaphone className="w-7 h-7" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-black text-slate-900 tracking-tight">{ann.title}</h3>
                          {ann.expiresAt && (ann.expiresAt.toDate ? ann.expiresAt.toDate() : new Date(ann.expiresAt)) < new Date() && (
                            <span className="bg-red-100 text-red-600 text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest">Expired</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-2xl">{ann.message}</p>
                        <div className="flex items-center gap-4 pt-2">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Posted: {formatDate(ann.createdAt)}</span>
                          </div>
                          {ann.expiresAt && (
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Expires: {formatDate(ann.expiresAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setConfirmDialog({
                        isOpen: true,
                        title: 'Delete Announcement?',
                        message: 'This will permanently remove this notification for all interns.',
                        onConfirm: async () => {
                          await deleteDoc(doc(db, 'announcements', ann.id));
                          setConfirmDialog(null);
                        }
                      })}
                      className="flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 bg-white border border-slate-100 text-red-500 hover:bg-red-50 hover:border-red-100 rounded-2xl transition-all font-black text-xs uppercase tracking-widest shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
</div>

  {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl space-y-6">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{confirmDialog.title}</h3>
              <p className="text-slate-500 font-medium leading-relaxed">{confirmDialog.message}</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setConfirmDialog(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all">Cancel</button>
              <button onClick={confirmDialog.onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-100 transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl relative overflow-y-auto max-h-[90vh]">
            <button onClick={() => setSelectedUser(null)} className="absolute top-8 right-8 p-3 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all">
              <XCircle className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-8 mb-10">
              <div className="w-24 h-24 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white text-4xl font-black">
                {selectedUser.displayName?.charAt(0) || selectedUser.email.charAt(0)}
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">{selectedUser.displayName || 'No Name'}</h3>
                <p className="text-slate-500 font-bold flex items-center gap-2 uppercase text-xs tracking-widest">
                  <Mail className="w-4 h-4" /> {selectedUser.email}
                </p>
                <span className={cn(
                  "inline-block text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                  selectedUser.role === 'admin' ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
                )}>
                  {selectedUser.role}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" /> Education
                </h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-900">{selectedUser.profile?.college || 'N/A'}</p>
                  <p className="text-xs font-medium text-slate-500">{selectedUser.profile?.degree} ({selectedUser.profile?.graduationYear})</p>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Briefcase className="w-4 h-4" /> Contact
                </h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-900">{selectedUser.profile?.phone || 'N/A'}</p>
                  <p className="text-xs font-medium text-slate-500">{selectedUser.profile?.address || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Enrollment History</h4>
              <div className="space-y-4">
                {activeEnrollments.filter(e => e.userId === selectedUser.uid).map(en => (
                  <div key={en.id} className="p-4 border border-slate-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{en.internshipTitle}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(en.startDate)} - {formatDate(en.endDate)}</p>
                    </div>
                    <span className="bg-green-100 text-green-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Verified</span>
                  </div>
                ))}
                {pendingEnrollments.filter(e => e.userId === selectedUser.uid).map(en => (
                  <div key={en.id} className="p-4 border border-slate-100 rounded-2xl flex items-center justify-between bg-amber-50/50">
                    <div>
                      <p className="font-bold text-slate-900">{en.internshipTitle}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Verification</p>
                    </div>
                    <span className="bg-amber-100 text-amber-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Pending</span>
                  </div>
                ))}
                {activeEnrollments.filter(e => e.userId === selectedUser.uid).length === 0 && pendingEnrollments.filter(e => e.userId === selectedUser.uid).length === 0 && (
                  <p className="text-sm text-slate-400 font-medium italic">No enrollments found for this user.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AddAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', message: '', type: 'info', duration: '24' });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + parseInt(formData.duration) * 60 * 60 * 1000);
      
      await addDoc(collection(db, 'announcements'), { 
        title: formData.title,
        message: formData.message,
        type: formData.type,
        createdAt: Timestamp.now(),
        expiresAt: Timestamp.fromDate(expiresAt)
      });
      setIsOpen(false);
      setFormData({ title: '', message: '', type: 'info', duration: '24' });
    } catch (error) {
      console.error('Error adding announcement:', error);
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 bg-slate-900 hover:bg-blue-600 text-white font-black py-3 px-6 rounded-2xl transition-all shadow-xl shadow-slate-100">
        <Plus className="w-5 h-5" />
        <span>New Announcement</span>
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Post Announcement</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Title</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold" placeholder="e.g. System Maintenance" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Message</label>
                <textarea required value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium min-h-[120px]" placeholder="What do you want to announce?" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Type</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold">
                    <option value="info">Information</option>
                    <option value="warning">Warning</option>
                    <option value="success">Success</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Display Duration</label>
                  <select value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold">
                    <option value="1">1 Hour</option>
                    <option value="6">6 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">1 Day</option>
                    <option value="72">3 Days</option>
                    <option value="168">1 Week</option>
                    <option value="720">1 Month</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all">Post Now</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon: any, label: string, value: number, color: string }) {
  const colors: any = {
    blue: "text-blue-600 bg-blue-50 border-blue-100 shadow-blue-50",
    purple: "text-purple-600 bg-purple-50 border-purple-100 shadow-purple-50",
    green: "text-green-600 bg-green-50 border-green-100 shadow-green-50"
  };
  return (
    <div className={cn("p-8 rounded-[2.5rem] border flex items-center gap-8 bg-white shadow-xl transition-all hover:scale-[1.02]", colors[color])}>
      <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center", colors[color].replace('bg-', 'bg-opacity-50 bg-'))}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
        <p className="text-4xl font-black text-slate-900 tracking-tighter">{value}</p>
      </div>
    </div>
  );
}

function EmptyState({ icon, title }: { icon: any, title: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-slate-300 space-y-4">
      {icon}
      <p className="font-bold text-slate-400">{title}</p>
    </div>
  );
}

function AddInternshipModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', category: 'frontend', duration: '30_days', fee: 100 });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'internships'), { ...formData, active: true });
      setIsOpen(false);
      setFormData({ title: '', description: '', category: 'frontend', duration: '30_days', fee: 100 });
    } catch (error) {
      console.error('Error adding internship:', error);
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-6 rounded-2xl transition-all shadow-xl shadow-blue-100">
        <Plus className="w-5 h-5" />
        <span>New Track</span>
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Create New Track</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Track Title</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold" placeholder="e.g. Frontend Masterclass" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Description</label>
                <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium min-h-[120px]" placeholder="What will interns learn?" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold">
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                    <option value="fullstack">Fullstack</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Duration</label>
                  <select value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold">
                    <option value="5_minutes">5 Minutes</option>
                    <option value="1_day">1 Day</option>
                    <option value="7_days">7 Days</option>
                    <option value="15_days">15 Days</option>
                    <option value="30_days">30 Days</option>
                    <option value="45_days">45 Days</option>
                    <option value="60_days">60 Days</option>
                    <option value="90_days">90 Days</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Registration Fee (₹)</label>
                <input type="number" required value={formData.fee} onChange={(e) => setFormData({...formData, fee: parseInt(e.target.value) || 0})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold" placeholder="100" />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all">Create Track</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function AddTaskModal({ internship }: { internship: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', dayNumber: 5 });
  const [existingTasks, setExistingTasks] = useState<any[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const q = query(collection(db, 'tasks'), where('internshipId', '==', internship.id));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setExistingTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsubscribe();
    }
  }, [isOpen, internship.id]);

  const isMinutes = internship.duration?.includes('minutes');
  const durationUnits = parseInt(internship.duration?.split('_')[0] || '30');
  const expectedTasks = isMinutes ? durationUnits : Math.floor(durationUnits / 5);

  useEffect(() => {
    if (isOpen && existingTasks.length > 0) {
      const maxUnit = Math.max(...existingTasks.map(t => t.dayNumber));
      if (maxUnit < durationUnits) {
        setFormData(prev => ({ ...prev, dayNumber: maxUnit + (isMinutes ? 1 : 5) }));
      }
    } else if (isOpen && existingTasks.length === 0) {
      setFormData(prev => ({ ...prev, dayNumber: isMinutes ? 1 : 5 }));
    }
  }, [isOpen, existingTasks.length, durationUnits, isMinutes]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'tasks'), { ...formData, internshipId: internship.id });
      
      // Notify all enrolled users
      const enrollmentsRef = collection(db, 'enrollments');
      const q = query(enrollmentsRef, where('internshipId', '==', internship.id), where('paymentStatus', '==', 'verified'));
      const snapshot = await getDocs(q);
      
      const notificationPromises = snapshot.docs.map(enrollDoc => {
        const enrollment = enrollDoc.data();
        return addDoc(collection(db, 'notifications'), {
          userId: enrollment.userId,
          title: 'New Task Assigned! 🚀',
          message: `A new task "${formData.title}" has been assigned to your ${internship.title} track.`,
          type: 'task',
          read: false,
          createdAt: Timestamp.now()
        });
      });
      
      await Promise.all(notificationPromises);

      setIsOpen(false);
      setFormData({ title: '', description: '', dayNumber: 5 });
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-600 transition-all">
        <Plus className="w-4 h-4" />
        <span>Tasks ({existingTasks.length}/{expectedTasks})</span>
      </button>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Assign Task</h3>
              <div className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                {existingTasks.length} of {expectedTasks} Assigned
              </div>
            </div>

            <div className="mb-8 space-y-3">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Existing Tasks</p>
              {existingTasks.length === 0 ? (
                <p className="text-sm text-slate-400 font-medium italic">No tasks assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {existingTasks.sort((a, b) => a.dayNumber - b.dayNumber).map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="bg-white text-slate-900 text-[10px] font-black px-2 py-1 rounded-lg border border-slate-200">{isMinutes ? 'Min' : 'Day'} {t.dayNumber}</span>
                        <span className="text-sm font-bold text-slate-700 truncate max-w-[150px]">{t.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {confirmDeleteId === t.id ? (
                          <div className="flex items-center gap-2 animate-fade-in">
                            <button onClick={async () => {
                              await deleteDoc(doc(db, 'tasks', t.id));
                              setConfirmDeleteId(null);
                            }} className="text-[10px] font-black text-red-500 hover:text-red-600 uppercase tracking-widest">Confirm</button>
                            <button onClick={() => setConfirmDeleteId(null)} className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDeleteId(t.id)} className="text-red-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 pt-6 border-t border-slate-100">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{isMinutes ? 'Minute' : 'Day'} Number</label>
                <input type="number" required step={isMinutes ? 1 : 5} value={formData.dayNumber || ''} onChange={(e) => setFormData({...formData, dayNumber: parseInt(e.target.value) || 0})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Task Title</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Instructions</label>
                <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium min-h-[120px]" />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

