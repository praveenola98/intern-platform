import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, collection, getDocs, addDoc, onSnapshot } from './lib/firebase';
import { User } from 'firebase/auth';
import Auth from './components/Auth';
import ProfileForm from './components/ProfileForm';
import Profile from './components/Profile';
import InternshipList from './components/InternshipList';
import EnrollmentForm from './components/EnrollmentForm';
import InternDashboard from './components/InternDashboard';
import AdminDashboard from './components/AdminDashboard';
import Landing from './components/Landing';
import Navbar from './components/Navbar';
import VerifyCertificate from './components/VerifyCertificate';
import PublicPortfolio from './components/PublicPortfolio';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const seedInternships = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'internships'));
        if (snapshot.empty) {
          const initialInternships = [
            { title: 'Frontend Development', description: 'Master React, Tailwind CSS, and modern frontend tools.', category: 'frontend', active: true },
            { title: 'Backend Development', description: 'Build scalable APIs with Node.js, Express, and Firebase.', category: 'backend', active: true },
            { title: 'Fullstack Web Development', description: 'Become a complete developer by mastering both ends.', category: 'fullstack', active: true }
          ];
          for (const internship of initialInternships) {
            await addDoc(collection(db, 'internships'), internship);
          }
        }
      } catch (error) {
        console.error('Error seeding internships:', error);
      }
    };
    seedInternships();

    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeDoc) {
        unsubscribeDoc();
        unsubscribeDoc = null;
      }

      if (currentUser) {
        setUser(currentUser);
        // Use onSnapshot for real-time user data updates
        unsubscribeDoc = onSnapshot(doc(db, 'users', currentUser.uid), async (docSnap) => {
          if (docSnap.exists()) {
            setUserData(docSnap.data());
            setLoading(false);
          } else {
            // Create user document if it doesn't exist
            const isAdmin = currentUser.email === 'olapraveen34@gmail.com';
            const newUserData = {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              role: isAdmin ? 'admin' : 'intern',
              profile: null
            };
            try {
              await setDoc(doc(db, 'users', currentUser.uid), newUserData);
              // onSnapshot will trigger again with the new data
            } catch (err) {
              console.error("Error creating user doc:", err);
              setUserData(newUserData);
              setLoading(false);
            }
          }
        }, (error) => {
          console.error("User doc snapshot error:", error);
          setLoading(false);
        });
      } else {
        setUser(null);
        setUserData(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Navbar userData={userData} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/verify/*" element={<VerifyCertificate />} />
            <Route path="/portfolio/:userId" element={<PublicPortfolio />} />

            <Route path="/profile-setup" element={
              user && !userData?.profile ? (
                <ProfileForm 
                  onComplete={(data) => setUserData(prev => prev ? { ...prev, profile: data } : null)} 
                  initialData={{ displayName: userData?.displayName || '', phone: '', address: '', college: '', degree: '', graduationYear: '', experience: '' }} 
                />
              ) : (
                user ? <Navigate to="/profile" /> : <Navigate to="/auth" />
              )
            } />

            <Route path="/profile" element={
              user && userData?.profile ? <Profile userData={userData} /> : (user ? <Navigate to="/profile-setup" /> : <Navigate to="/auth" />)
            } />

            <Route path="/profile/edit" element={
              user && userData?.profile ? <ProfileForm onComplete={(data) => setUserData(prev => prev ? { ...prev, profile: data } : null)} initialData={userData.profile} /> : (user ? <Navigate to="/profile-setup" /> : <Navigate to="/auth" />)
            } />

            <Route path="/internships" element={
              user && !userData?.profile && userData?.role === 'intern' ? <Navigate to="/profile-setup" /> : <InternshipList />
            } />

            <Route path="/enroll/:internshipId" element={
              user && userData?.profile ? <EnrollmentForm userData={userData} /> : (user ? <Navigate to="/profile-setup" /> : <Navigate to="/auth" />)
            } />

            <Route path="/dashboard" element={
              user && userData?.role === 'intern' ? (
                userData?.profile ? <InternDashboard /> : <Navigate to="/profile-setup" />
              ) : <Navigate to="/" />
            } />

            <Route path="/admin" element={
              user && userData?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
