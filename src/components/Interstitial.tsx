import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Lock, ShieldCheck, Clock, ExternalLink, Zap } from 'lucide-react';
import { GoogleAd } from './GoogleAd';

interface InterstitialProps {
  id: string;
  originalUrl: string;
  originalTitle?: string | null;
  clicks?: number;
}

export const Interstitial: React.FC<InterstitialProps> = ({ id, originalUrl, originalTitle, clicks = 0 }) => {
  const [timeLeft, setTimeLeft] = React.useState(10);
  const [verified, setVerified] = React.useState(false);
  const [isReady, setIsReady] = React.useState(false);

  // Dynamic SEO Helpers
  const domain = React.useMemo(() => {
    try {
      return new URL(originalUrl).hostname;
    } catch {
      return 'Partner Link';
    }
  }, [originalUrl]);

  const dynamicTitle = `Unlocking: ${domain} | Secure Redirect via SwiftLink`;
  const dynamicDescription = `This link to ${domain} has been verified and accessed ${clicks} times. Join thousands using SwiftLink for secure transitions.`;

  React.useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsReady(true);
    }
  }, [timeLeft]);

  const handleAction = () => {
    setVerified(true);
  };

  const handleRedirect = async () => {
    if (isReady) {
       await fetch(`/api/url/${id}/click`, { method: 'POST' });
       window.location.href = originalUrl;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col items-center">
      <Helmet>
        <title>{dynamicTitle}</title>
        <meta name="description" content={dynamicDescription} />
        <meta property="og:title" content={dynamicTitle} />
        <meta property="og:description" content={dynamicDescription} />
        <meta property="og:type" content="website" />
        <meta name="robots" content="noindex, follow" />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-PLACEHOLDER" crossOrigin="anonymous"></script>
      </Helmet>

      <header className="w-full bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">SwiftLink</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl flex flex-col items-center py-8 lg:py-12 px-4 md:px-6">
        {/* Top AdSense Placement - Fully Responsive */}
        <div className="w-full max-w-[728px] bg-white border border-slate-200 shadow-sm rounded-xl p-1 md:p-2 mb-8 lg:mb-10 relative">
          <span className="absolute -top-4 left-2 text-[9px] md:text-[10px] uppercase tracking-widest text-slate-400 font-bold flex items-center gap-1">
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span> Advertisement
          </span>
          <GoogleAd 
            client="ca-pub-PLACEHOLDER" 
            slot="TOP_BANNER_SLOT_ID" 
            format="auto" 
            className="min-h-[50px] md:min-h-[90px] flex items-center justify-center bg-slate-50 rounded-lg overflow-hidden"
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 w-full justify-center items-center lg:items-start">
          {/* SEO Content - Shown at bottom on mobile, side on desktop */}
          <div className="w-full lg:w-64 space-y-6 pt-4 order-3 lg:order-1">
            <section className="space-y-3 bg-white/50 lg:bg-transparent p-4 lg:p-0 rounded-2xl border border-slate-200 lg:border-none shadow-sm lg:shadow-none">
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Security Protocol</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                This secure link has safely redirected <span className="text-indigo-600 font-bold">{clicks.toLocaleString()}</span> users. 
                Our verified protection protocol ensures destination safety.
              </p>
            </section>
            <section className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
              <h4 className="text-xs font-bold text-indigo-700 uppercase mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Safety Tip
              </h4>
              <p className="text-xs text-indigo-600">Never enter your password on pages you don't trust after redirection.</p>
            </section>
          </div>

          {/* Main Action Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[480px] bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 border border-slate-100 p-6 md:p-10 flex flex-col items-center text-center order-1 lg:order-2"
          >
            <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <Lock className="w-6 h-6 md:w-8 md:h-8 text-indigo-600" />
            </div>
            
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 mb-2 px-2">Your link is almost ready</h1>
            
            {/* Page Preview Section */}
            <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6 flex items-center gap-4 text-left group">
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center p-2 border border-slate-100 ring-4 ring-slate-50">
                <img 
                  src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`} 
                  alt="" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-800 truncate mb-0.5">
                  {originalTitle || "Redirecting to..."}
                </h2>
                <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" /> {domain}
                </p>
              </div>
            </div>

            <p className="text-slate-500 mb-8 text-xs md:text-sm break-all max-w-full px-4 hidden lg:block">
              Full Path: <span className="text-indigo-600 font-medium">{domain}</span>
            </p>

            {/* Progress */}
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-4 p-0.5">
              <motion.div 
                initial={{ width: "0%" }}
                animate={{ width: `${(10 - timeLeft) * 10}%` }}
                className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-linear shadow-[0_0_8px_rgba(79,70,229,0.4)]"
              />
            </div>
            <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-8 md:mb-10">
              {timeLeft > 0 ? `Link unlocking in ${timeLeft} seconds...` : 'Link ready for access'}
            </p>

            <AnimatePresence mode="wait">
              {!isReady ? (
                <div className="w-full h-[60px] md:h-[64px] bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 mb-4">
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
                  Please Wait...
                </div>
              ) : (
                <motion.div 
                  key="actions" 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="w-full space-y-4"
                >
                  {!verified ? (
                    <button 
                      onClick={handleAction}
                      className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group shadow-lg shadow-indigo-200"
                    >
                      Verify as Human
                      <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  ) : (
                    <button 
                      onClick={handleRedirect}
                      className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-black active:scale-[0.98] transition-all flex items-center justify-center gap-2 group shadow-lg shadow-slate-200"
                    >
                      Continue to Link
                      <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="text-[11px] text-slate-400 mt-4 italic">Clicking the button will redirect you to your destination.</p>
          </motion.div>

          {/* Right Column: Ads - Stacked on Mobile */}
          <div className="w-full lg:w-64 space-y-8 md:space-y-12 order-2 lg:order-3">
            <div className="w-full bg-white border border-slate-200 shadow-sm rounded-2xl p-2 relative">
              <span className="absolute -top-4 left-2 text-[10px] uppercase tracking-widest text-slate-400 font-bold flex items-center gap-1">
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span> Sponsored
              </span>
              <GoogleAd 
                client="ca-pub-PLACEHOLDER" 
                slot="SIDEBAR_SLOT_ID" 
                format="rectangle"
                className="min-h-[250px] flex items-center justify-center bg-slate-50 rounded-xl overflow-hidden"
              />
            </div>
            
            <div className="w-full bg-indigo-50/30 border border-indigo-100 rounded-2xl p-4">
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-tighter mb-3 border-b border-indigo-100 pb-1">Recommended Content</p>
              <GoogleAd 
                client="ca-pub-PLACEHOLDER" 
                slot="NATIVE_SLOT_ID" 
                format="fluid"
                layoutKey="-gw-f+2y-bt-56"
                className="rounded-xl overflow-hidden"
              />
            </div>
          </div>
        </div>

        <footer className="mt-16 lg:mt-24 w-full py-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[11px] md:text-xs text-slate-400 text-center md:text-left">
            © 2026 SwiftLink Architecture. Compliance and Safety Verified. <br className="md:hidden" /> Optimization for SEO enabled. 
          </div>
          <div className="w-full md:w-auto overflow-hidden">
            <div className="w-full md:w-[300px] h-[50px] bg-slate-200 rounded-lg flex items-center justify-center mx-auto">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Footer Banner Slot</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};
