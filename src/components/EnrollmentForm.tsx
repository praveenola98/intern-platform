import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db, auth, doc, getDoc, addDoc, collection, Timestamp } from '../lib/firebase';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2, CreditCard, Clock, CheckCircle2, AlertCircle, ArrowRight, Upload, IndianRupee, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';
import { addDays, format } from 'date-fns';

const DURATIONS = [
  { label: '1 Day', value: '1_day', days: 1 },
  { label: '7 Days', value: '7_days', days: 7 },
  { label: '15 Days', value: '15_days', days: 15 },
  { label: '30 Days', value: '30_days', days: 30 },
  { label: '45 Days', value: '45_days', days: 45 },
  { label: '60 Days', value: '60_days', days: 60 },
  { label: '90 Days', value: '90_days', days: 90 },
  { label: '6 Months', value: '6_months', days: 180 }
];

export default function EnrollmentForm({ userData }: { userData?: any }) {
  const { internshipId } = useParams();
  const navigate = useNavigate();
  const [internship, setInternship] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState('30_days');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [utr, setUtr] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: Duration & Dates, 2: Payment
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const fetchInternship = async () => {
      if (!internshipId) return;
      const docRef = doc(db, 'internships', internshipId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setInternship({ id: docSnap.id, ...data });
        if (data.duration) setDuration(data.duration);
      }
      setLoading(false);
    };
    fetchInternship();
  }, [internshipId]);

  const selectedDuration = DURATIONS.find(d => d.value === duration);
  const endDate = addDays(new Date(startDate), selectedDuration?.days || 0);

  const handleEnroll = async () => {
    if (!auth.currentUser || !internshipId || !utr) return;
    setIsSubmitting(true);
    try {
      const getDomainInitials = (title: string) => {
        return title.split(' ').map(word => word[0]).join('').toUpperCase();
      };
      const getUserInitials = (name: string) => {
        return name.split(' ').map(word => word[0]).join('').toUpperCase();
      };
      const year = new Date().getFullYear();
      const domain = getDomainInitials(internship.title);
      const userInitials = getUserInitials(userData?.displayName || auth.currentUser.displayName || 'IN');
      const randomNum = Math.floor(100 + Math.random() * 900);
      const internId = `CWS/${domain}/${year}/${userInitials}/${randomNum}`;

      const enrollmentData = {
        userId: auth.currentUser.uid,
        userName: userData?.displayName || auth.currentUser.displayName || 'Anonymous',
        internshipId,
        internshipTitle: internship.title,
        duration,
        amount: internship.fee || 100,
        paymentStatus: 'pending',
        status: 'active',
        utr,
        screenshotUrl: screenshotUrl || 'https://via.placeholder.com/150', // Mock screenshot
        enrolledAt: Timestamp.now(),
        startDate: Timestamp.fromDate(new Date(startDate)),
        endDate: Timestamp.fromDate(endDate),
        internId
      };
      await addDoc(collection(db, 'enrollments'), enrollmentData);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error enrolling:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  if (!internship) return <div className="text-center py-12 text-slate-500">Internship not found.</div>;

  const fee = internship.fee || 100;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-0">
      <div className="flex items-center gap-2 sm:gap-4 mb-8">
        <div className={cn(
          "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-sm sm:text-base shrink-0",
          step === 1 ? "bg-blue-600 text-white" : "bg-green-100 text-green-600"
        )}>
          {step === 1 ? '1' : <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />}
        </div>
        <div className="h-px bg-slate-200 flex-grow" />
        <div className={cn(
          "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-sm sm:text-base shrink-0",
          step === 2 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"
        )}>
          2
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {step === 1 ? (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 space-y-8">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Clock className="w-6 h-6 text-blue-600" />
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Internship Duration</h2>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Selected Program</p>
                    <p className="text-lg font-black text-slate-900 tracking-tight">{internship.title}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fixed Duration</p>
                    <p className="text-lg font-black text-blue-600 tracking-tight">{selectedDuration?.label}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Choose Start Date</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">End Date (Auto-calculated)</label>
                    <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-bold">
                      {format(endDate, 'PPP')}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-6 h-6 text-blue-600" />
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Payment Verification</h2>
                </div>
                <p className="text-sm md:text-base text-slate-500 font-medium leading-relaxed">
                  Scan the QR code below and pay <span className="font-black text-slate-900">₹{fee}</span>. Then enter the UTR number and upload the screenshot.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-8 items-center justify-center bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-100">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 shrink-0">
                  <QRCodeSVG value={`upi://pay?pa=olapraveen34@ybl&pn=CodeQiro&am=${fee}&cu=INR`} size={160} />
                  <p className="text-center mt-3 text-xs font-black text-slate-900 uppercase tracking-widest">Scan to Pay</p>
                </div>
                <div className="space-y-6 text-center md:text-left">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Payee Name</p>
                    <p className="font-black text-slate-900 text-lg tracking-tight">CodeQiro WebSolution</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Amount to Pay</p>
                    <p className="text-3xl font-black text-blue-600 flex items-center justify-center md:justify-start gap-1 tracking-tighter">
                      <IndianRupee className="w-6 h-6" /> {fee}
                    </p>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Verification takes 24-48 hours</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">UTR / Transaction ID</label>
                  <input
                    type="text"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    placeholder="Enter 12-digit UTR number"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Screenshot URL (Optional for demo)</label>
                  <input
                    type="text"
                    value={screenshotUrl}
                    onChange={(e) => setScreenshotUrl(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    placeholder="Link to payment screenshot"
                  />
                </div>
                
                <div className="pt-2">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                    />
                    <span className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed group-hover:text-slate-700 transition-colors">
                      I agree to the <span className="font-black text-slate-900 underline">Terms & Conditions</span> and understand that the registration fee is non-refundable. I confirm that the UTR number provided is correct.
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="w-full sm:flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black py-4 px-6 rounded-2xl transition-all uppercase text-xs tracking-widest"
                >
                  Back
                </button>
                <button
                  onClick={handleEnroll}
                  disabled={!utr || !acceptedTerms || isSubmitting}
                  className="w-full sm:flex-[2] bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 uppercase text-xs tracking-widest"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit for Verification'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8">
            <h3 className="font-black text-slate-900 mb-6 tracking-tight">Summary</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Internship</span>
                <span className="font-black text-slate-900 text-right">{internship.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Duration</span>
                <span className="font-black text-slate-900">{selectedDuration?.label}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Start Date</span>
                <span className="font-black text-slate-900">{format(new Date(startDate), 'PP')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Reg. Fee</span>
                <span className="font-black text-slate-900">₹{fee}</span>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-lg font-black tracking-tight">
                <span className="text-slate-900">Total</span>
                <span className="text-blue-600">₹{fee}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-slate-100">
            <h3 className="font-black mb-4 tracking-tight">Why CodeQiro?</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" /> 
                <span className="font-medium text-slate-300">Real-world projects & hands-on experience</span>
              </li>
              <li className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" /> 
                <span className="font-medium text-slate-300">Professional Verified Certificate</span>
              </li>
              <li className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" /> 
                <span className="font-medium text-slate-300">Direct mentorship & support</span>
              </li>
              <li className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" /> 
                <span className="font-medium text-slate-300">Task-based progressive learning</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
