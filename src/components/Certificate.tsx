import { QRCodeCanvas } from 'qrcode.react';
import { Award, ShieldCheck, Calendar, User as UserIcon, Briefcase, CheckCircle2, Download, Loader2, Image as ImageIcon, Printer } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function Certificate({ enrollment, user }: { enrollment: any, user: any }) {
  const qrData = window.location.origin + "/verify/" + enrollment.internId;
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [sigBase64, setSigBase64] = useState<string | null>(null);

  useEffect(() => {
    const fetchAsBase64 = async (url: string) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (e) {
        console.error('Failed to fetch image for base64 conversion:', e);
        return null;
      }
    };

    // Pre-fetch images to avoid CORS issues during canvas capture
    fetchAsBase64('https://lh3.googleusercontent.com/d/1je3BPaI6H2ehuikWOVeOUoEJ6UglAkpf').then(setLogoBase64);
    fetchAsBase64('https://lh3.googleusercontent.com/d/1HvPujRGRgr575RRmZZVijHSgSIOYPNjJ').then(setSigBase64);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async (format: 'pdf' | 'png' = 'pdf') => {
    if (!certificateRef.current) return;
    setIsDownloading(true);
    setDownloadError(null);

    try {
      const safeInternId = enrollment.internId.replace(/[\/\\]/g, '_');
      const element = certificateRef.current;

      // Small delay to ensure everything is rendered
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        width: 800,
        height: 1100,
      });

      if (format === 'png') {
        const imgData = canvas.toDataURL('image/png', 1.0);
        const link = document.createElement('a');
        link.href = imgData;
        link.download = `Certificate_${safeInternId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const pdf = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const ratio = Math.min(pdfWidth / canvas.width, pdfHeight / canvas.height);
        const width = canvas.width * ratio;
        const height = canvas.height * ratio;
        const x = (pdfWidth - width) / 2;
        const y = (pdfHeight - height) / 2;

        pdf.addImage(imgData, 'JPEG', x, y, width, height);
        pdf.save(`Certificate_${safeInternId}.pdf`);
      }
      
    } catch (error: any) {
      console.error('Error generating certificate:', error);
      setDownloadError(`Error: ${error?.message || 'Download failed'}. Try Print or Screenshot.`);
    } finally {
      setIsDownloading(false);
    }
  };

  // Extract college from user profile if available
  const collegeName = user?.profile?.college || "Your College/University";
  const internName = user?.displayName || "Intern Name";
  const issueDate = enrollment?.completedAt ? formatDate(enrollment.completedAt) : formatDate(new Date());
  const certId = enrollment.internId;

  return (
    <div className="space-y-6">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          #certificate-to-print, #certificate-to-print * { visibility: visible; }
          #certificate-to-print { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            margin: 0; 
            padding: 0;
            box-shadow: none;
          }
          .no-print { display: none !important; }
        }
      `}} />

      <div className="flex flex-col items-end gap-3 no-print">
        <div className="flex flex-wrap justify-end gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button 
            onClick={() => handleDownload('png')}
            disabled={isDownloading}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all disabled:opacity-50"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Save Image</span>
          </button>
          <button 
            onClick={() => handleDownload('pdf')}
            disabled={isDownloading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Direct PDF</span>
              </>
            )}
          </button>
        </div>
        {downloadError && (
          <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-100">{downloadError}</p>
        )}
      </div>

      <div 
        id="certificate-to-print"
        ref={certificateRef}
        className="bg-white p-12 relative shadow-2xl w-[800px] min-h-[1100px] mx-auto text-slate-900 font-sans overflow-hidden"
        style={{ color: '#1a1a1a' }}
      >
        {/* Header Section */}
        <div className="flex justify-between items-start mb-20">
          {/* Logo */}
          <div className="flex flex-col items-start">
            {logoBase64 ? (
              <img 
                src={logoBase64} 
                alt="CodeQiro Logo" 
                className="h-24 w-auto object-contain"
              />
            ) : (
              <img 
                src="https://lh3.googleusercontent.com/d/1je3BPaI6H2ehuikWOVeOUoEJ6UglAkpf" 
                alt="CodeQiro Logo" 
                className="h-24 w-auto object-contain"
                crossOrigin="anonymous"
              />
            )}
          </div>

          {/* QR Code & ID */}
          <div className="flex flex-col items-center gap-1">
            <div className="bg-white p-1 border border-slate-200">
              <QRCodeCanvas value={qrData} size={90} level="H" />
            </div>
            <span className="text-[7px] font-black uppercase text-slate-400 tracking-tighter">Scan to Verify & Details</span>
            <span className="text-[9px] font-bold font-mono tracking-tight">{certId}</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-2xl font-bold underline underline-offset-8 decoration-2">Internship Certificate</h1>
        </div>

        {/* Body Content */}
        <div className="space-y-8 text-lg leading-relaxed px-4">
          <p>
            This certifies that <span className="font-bold">{internName}</span> from <span className="font-bold">{collegeName}</span> successfully completed his internship starting from <span className="font-bold">{enrollment.startDate ? formatDate(enrollment.startDate) : (enrollment.createdAt ? formatDate(enrollment.createdAt) : 'N/A')}</span> to <span className="font-bold">{enrollment.endDate ? formatDate(enrollment.endDate) : (enrollment.completedAt ? formatDate(enrollment.completedAt) : 'N/A')}</span> with CodeQiro Web Solution.
          </p>

          <p>
            Internship: <span className="font-bold">{enrollment.internshipTitle}</span>
          </p>

          <p>
            During his tenure, we found him active and competent in executing all assigned tasks and his services were satisfactory.
          </p>

          <p>
            We wish him great success in all of his future endeavours.
          </p>
        </div>

        {/* Date & Signature Section */}
        <div className="mt-32 flex justify-between items-end px-4">
          <div className="pb-4">
            <p className="text-lg font-medium">Date: {issueDate}</p>
          </div>

          <div className="flex flex-col items-center text-center">
            {/* Signature Section */}
            <div className="mb-2">
              {sigBase64 ? (
                <img 
                  src={sigBase64} 
                  alt="Authorized Signature" 
                  className="h-20 w-auto object-contain"
                />
              ) : (
                <img 
                  src="https://lh3.googleusercontent.com/d/1HvPujRGRgr575RRmZZVijHSgSIOYPNjJ" 
                  alt="Authorized Signature" 
                  className="h-20 w-auto object-contain"
                  crossOrigin="anonymous"
                />
              )}
            </div>
            <div className="space-y-0.5 mt-2">
              <p className="font-bold text-sm">Praveen Kumar</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Founder & Mentor, CodeQiro</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-12 left-12 right-12 pt-8 border-t border-slate-100">
          <div className="space-y-1">
            <p className="font-bold text-sm">CodeQiro Web Solution</p>
            <p className="text-[10px] text-slate-500">Corp. Office: Nawalgarh, Jhunjhunu, Rajasthan - 333042</p>
            <div className="flex gap-4 text-[10px] text-slate-500">
              <span>Contact: +91-9783941243</span>
              <span>Website: www.codeqiro.in</span>
              <span>Mail: hr.codeqiro@yahoo.com</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
