import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db, auth, doc, setDoc } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { User, Phone, MapPin, GraduationCap, Briefcase, Loader2, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

const profileSchema = z.object({
  displayName: z.string().min(3, 'Full name must be at least 3 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  college: z.string().min(3, 'College name must be at least 3 characters'),
  degree: z.string().min(2, 'Degree must be at least 2 characters'),
  graduationYear: z.string().min(4, 'Graduation year must be 4 digits'),
  experience: z.string().optional()
});

type ProfileData = z.infer<typeof profileSchema>;

export default function ProfileForm({ onComplete, initialData }: { onComplete: (data: ProfileData) => void, initialData?: ProfileData }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialData
  });

  useEffect(() => {
    if (initialData) reset(initialData);
  }, [initialData, reset]);

  const onSubmit = async (data: ProfileData) => {
    if (!auth.currentUser) return;
    setIsSubmitting(true);
    setError(null);
    
    // Set a timeout to prevent indefinite "Saving..." state
    const timeoutId = setTimeout(() => {
      setIsSubmitting(prev => {
        if (prev) {
          setError("Saving is taking longer than expected. Please check your connection and try again.");
          return false;
        }
        return prev;
      });
    }, 30000); // 30 seconds timeout

    try {
      const { displayName, ...profileData } = data;
      
      // Firestore save with its own timeout
      const savePromise = setDoc(doc(db, 'users', auth.currentUser.uid), {
        displayName,
        profile: profileData
      }, { merge: true });

      const saveTimeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Database save timed out. Please check your internet connection.")), 10000)
      );

      await Promise.race([savePromise, saveTimeout]);

      clearTimeout(timeoutId);
      onComplete(data);
      
      // Immediate navigation since App.tsx will handle the redirect via onSnapshot
      navigate('/profile');
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to save profile. Please try again.');
      setIsSubmitting(false);
    }
  };

  const inputClasses = "w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-900 placeholder:text-slate-400";

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] shadow-xl p-10 border border-slate-100">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
          <User className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{initialData ? 'Update Profile' : 'Complete Your Profile'}</h1>
          <p className="text-slate-500 font-medium">Build your professional identity on CodeQiro.</p>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:col-span-2">
            <FormGroup label="Full Name" icon={<User className="w-4 h-4" />} error={errors.displayName?.message}>
              <input {...register('displayName')} className={inputClasses} placeholder="John Doe" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="Phone Number" icon={<Phone className="w-4 h-4" />} error={errors.phone?.message}>
              <input {...register('phone')} className={inputClasses} placeholder="+91 9876543210" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="Address" icon={<MapPin className="w-4 h-4" />} error={errors.address?.message}>
              <input {...register('address')} className={inputClasses} placeholder="City, State, Country" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="College/University" icon={<GraduationCap className="w-4 h-4" />} error={errors.college?.message}>
              <input {...register('college')} className={inputClasses} placeholder="IIT Bombay" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="Degree" icon={<GraduationCap className="w-4 h-4" />} error={errors.degree?.message}>
              <input {...register('degree')} className={inputClasses} placeholder="B.Tech Computer Science" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="Graduation Year" icon={<GraduationCap className="w-4 h-4" />} error={errors.graduationYear?.message}>
              <input {...register('graduationYear')} className={inputClasses} placeholder="2025" />
            </FormGroup>
          </div>

          <div className="md:col-span-1">
            <FormGroup label="Work Experience" icon={<Briefcase className="w-4 h-4" />}>
              <input {...register('experience')} className={inputClasses} placeholder="Previous internships" />
            </FormGroup>
          </div>
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="text-sm font-bold text-red-500 text-center">Please fix the errors above to continue.</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (initialData ? 'Update Profile' : 'Save & Continue')}
        </button>
      </form>
    </div>
  );
}

function FormGroup({ label, icon, children, error }: { label: string, icon: any, children: any, error?: string }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
        {icon} {label}
      </label>
      {children}
      {error && <p className="text-[10px] font-bold text-red-500 mt-1 uppercase tracking-wider">{error}</p>}
    </div>
  );
}
