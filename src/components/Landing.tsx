import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db, collection, getDocs, query, where } from '../lib/firebase';
import { Briefcase, Code, Database, Globe, ArrowRight, CheckCircle2, Users, Award, Mail, Phone, MapPin } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Landing() {
  const [internships, setInternships] = useState<any[]>([]);

  useEffect(() => {
    const fetchInternships = async () => {
      const q = query(collection(db, 'internships'), where('active', '==', true));
      const snapshot = await getDocs(q);
      setInternships(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchInternships();
  }, []);

  return (
    <div className="space-y-16 md:space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 md:pt-24 pb-16 md:pb-32">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-10">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 md:px-6 py-2 md:py-2.5 rounded-full text-[10px] md:text-xs font-black uppercase tracking-[0.2em] animate-bounce shadow-sm border border-blue-100">
              <Award className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>Government Registered Organization</span>
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-slate-900 leading-[0.9] tracking-tighter">
              BUILD YOUR <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">FUTURE</span> WITH US
            </h1>
            <p className="text-base md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium px-4">
              Join CodeQiro WebSolution's elite internship program. Gain real-world experience, 
              work on live projects, and jumpstart your career in tech.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-6 px-4">
              <Link to="/internships" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black py-4 md:py-5 px-8 md:px-12 rounded-2xl md:rounded-3xl transition-all shadow-2xl shadow-blue-100 text-center text-lg">
                Explore Tracks
              </Link>
              <a href="#about" className="w-full sm:w-auto bg-white border-2 border-slate-100 text-slate-600 font-black py-4 md:py-5 px-8 md:px-12 rounded-2xl md:rounded-3xl hover:bg-slate-50 transition-all text-center text-lg">
                Learn More
              </a>
            </div>
          </div>
        </div>
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] animate-pulse delay-700" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 bg-white p-6 md:p-12 rounded-3xl md:rounded-[3rem] shadow-sm border border-slate-100">
          <StatItem icon={Users} label="Active Interns" value="500+" />
          <StatItem icon={Award} label="Success Rate" value="98%" />
          <StatItem icon={Briefcase} label="Live Projects" value="50+" />
          <StatItem icon={CheckCircle2} label="Verified" value="Yes" />
        </div>
      </section>

      {/* Internships Section */}
      <section id="internships" className="container mx-auto px-4 space-y-8 md:space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Our Internship Tracks</h2>
          <p className="text-sm md:text-base text-slate-500 max-w-xl mx-auto">Choose from our specialized domains and start your learning journey with real-world tasks.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {internships.map((internship) => (
            <div key={internship.id} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mb-6",
                internship.category === 'frontend' ? "bg-blue-100 text-blue-600" :
                internship.category === 'backend' ? "bg-green-100 text-green-600" :
                "bg-purple-100 text-purple-600"
              )}>
                {internship.category === 'frontend' ? <Globe className="w-8 h-8" /> :
                 internship.category === 'backend' ? <Database className="w-8 h-8" /> :
                 <Code className="w-8 h-8" />}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-blue-600 transition-colors">{internship.title}</h3>
              <p className="text-slate-600 mb-8 leading-relaxed">{internship.description}</p>
              <Link to="/internships" className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-4 transition-all">
                <span>View Details</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl" />
            <img 
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80" 
              alt="About CodeQiro" 
              className="rounded-3xl md:rounded-[3rem] shadow-2xl relative z-10 w-full h-auto"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-6 md:space-y-8 order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest">
              <Users className="w-4 h-4" />
              <span>Who We Are</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">Empowering the Next Generation of <span className="text-blue-600">Digital Creators</span></h2>
            <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed">
              CodeQiro WebSolution is more than just a software company. We are a hub of innovation dedicated to bridging the gap between academic learning and industry requirements. Our mission is to provide students and freshers with a platform where they can apply their theoretical knowledge to real-world challenges.
            </p>
            <div className="grid grid-cols-2 gap-4 md:gap-8 pt-4">
              <div className="space-y-1 md:space-y-2">
                <p className="text-2xl md:text-3xl font-black text-slate-900">05+</p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Years of Excellence</p>
              </div>
              <div className="space-y-1 md:space-y-2">
                <p className="text-2xl md:text-3xl font-black text-slate-900">200+</p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Projects Delivered</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Careers Section */}
      <section id="careers" className="bg-slate-50 py-16 md:py-24">
        <div className="container mx-auto px-4 space-y-12 md:space-y-16">
          <div className="max-w-3xl mx-auto text-center space-y-4 md:space-y-6">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">Join Our <span className="text-blue-600">Core Team</span></h2>
            <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed">
              We are always looking for passionate individuals to join our core team. If you love solving complex problems and want to make an impact, check out our open positions.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            <CareerCard title="Senior Frontend Developer" type="Full Time" location="Remote / Jaipur" />
            <CareerCard title="Full Stack Engineer" type="Full Time" location="Remote / Jaipur" />
            <CareerCard title="UI/UX Designer" type="Contract" location="Remote" />
            <CareerCard title="Marketing Specialist" type="Full Time" location="Jaipur" />
          </div>
          <div className="text-center">
            <p className="text-sm md:text-base text-slate-400 font-bold px-4">Don't see a role for you? Send your CV to <span className="text-blue-600 break-all">careers@codeqiro.com</span></p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-900 py-16 md:py-24 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-6 md:space-y-8">
              <h2 className="text-3xl md:text-4xl font-bold leading-tight">Why Choose CodeQiro for Your Internship?</h2>
              <div className="space-y-4 md:space-y-6">
                <FeatureItem title="Task-Based Learning" desc="Get a new industry-standard task every 5 days to build your skills progressively." />
                <FeatureItem title="Expert Mentorship" desc="Direct access to senior developers for guidance and code reviews." />
                <FeatureItem title="Verified Certification" desc="Receive a professional certificate with a unique QR code for verification." />
                <FeatureItem title="Flexible Duration" desc="Choose from 15 days to 6 months based on your availability." />
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" 
                alt="Team working" 
                className="rounded-3xl md:rounded-[3rem] shadow-2xl w-full h-auto"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-4 -left-4 md:-bottom-8 md:-left-8 bg-blue-600 p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-xl">
                <p className="text-2xl md:text-4xl font-bold">100%</p>
                <p className="text-blue-100 text-[10px] md:text-sm">Practical Learning</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="container mx-auto px-4">
        <div className="bg-blue-600 rounded-3xl md:rounded-[3rem] p-8 md:p-16 lg:p-24 text-white relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 md:space-y-8">
              <h2 className="text-3xl md:text-4xl font-bold">Have Questions? Get in Touch</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0"><Mail className="w-5 h-5 md:w-6 md:h-6" /></div>
                  <span className="text-sm md:text-base break-all">olapraveen34@gmail.com</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0"><Phone className="w-5 h-5 md:w-6 md:h-6" /></div>
                  <span className="text-sm md:text-base">+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0"><MapPin className="w-5 h-5 md:w-6 md:h-6" /></div>
                  <span className="text-sm md:text-base">Jaipur, Rajasthan, India</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-6 md:p-8 text-slate-900 space-y-6">
              <h3 className="text-xl md:text-2xl font-bold">Send us a Message</h3>
              <div className="space-y-4">
                <input type="text" placeholder="Your Name" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <input type="email" placeholder="Your Email" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <textarea placeholder="Your Message" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] text-sm" />
                <button className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all text-sm uppercase tracking-widest">Send Message</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatItem({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="flex flex-col items-center gap-4 p-6 md:p-8 rounded-3xl hover:bg-slate-50 transition-all group">
      <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-50 text-blue-600 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6 md:w-8 md:h-8" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">{value}</p>
        <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
      </div>
    </div>
  );
}

function FeatureItem({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center mt-1">
        <CheckCircle2 className="w-4 h-4 text-white" />
      </div>
      <div>
        <h4 className="font-bold text-xl">{title}</h4>
        <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function CareerCard({ title, type, location }: { title: string, type: string, location: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xl font-black text-slate-900 tracking-tight">{title}</h4>
        <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{type}</span>
      </div>
      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
        <MapPin className="w-4 h-4" />
        <span>{location}</span>
      </div>
      <button className="mt-4 bg-slate-900 text-white font-black py-3 rounded-2xl hover:bg-blue-600 transition-all text-sm">
        Apply for Role
      </button>
    </div>
  );
}
