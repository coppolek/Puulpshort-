/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { Link2, Copy, Check, TrendingUp, Shield, Zap, Globe, ArrowRight, Share2, Twitter, Facebook, Linkedin, MessageCircle, Send, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Interstitial } from './components/Interstitial';

export default function App() {
  const [url, setUrl] = React.useState('');
  const [shortenedUrl, setShortenedUrl] = React.useState<{ id: string, shortLink: string } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [view, setView] = React.useState<'home' | 'interstitial'>('home');
  const [targetUrl, setTargetUrl] = React.useState<string | null>(null);
  const [targetTitle, setTargetTitle] = React.useState<string | null>(null);
  const [clickCount, setClickCount] = React.useState<number>(0);

  const socialLinks = [
    { name: 'Twitter', icon: Twitter, color: '#1DA1F2', url: (link: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(link)}` },
    { name: 'Facebook', icon: Facebook, color: '#1877F2', url: (link: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}` },
    { name: 'WhatsApp', icon: MessageCircle, color: '#25D366', url: (link: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(link)}` },
    { name: 'LinkedIn', icon: Linkedin, color: '#0A66C2', url: (link: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}` },
    { name: 'Telegram', icon: Send, color: '#0088cc', url: (link: string) => `https://t.me/share/url?url=${encodeURIComponent(link)}` },
  ];

  const handleNativeShare = async () => {
    if (shortenedUrl && navigator.share) {
      try {
        await navigator.share({
          title: 'Check out this link on SwiftLink',
          url: shortenedUrl.shortLink,
        });
      } catch (err) {
        console.log('Share failed:', err);
      }
    }
  };

  // Simple route handling
  React.useEffect(() => {
    const path = window.location.pathname;
    if (path.length === 7 && path.startsWith('/')) {
      const id = path.substring(1);
      fetch(`/api/url/${id}`)
        .then(res => res.json())
        .then(data => {
          if (data.originalUrl) {
            setTargetUrl(data.originalUrl);
            setTargetTitle(data.title || null);
            setClickCount(data.clicks || 0);
            setView('interstitial');
          } else {
            setView('home');
          }
        })
        .catch(() => setView('home'));
    }
  }, []);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl: url })
      });
      const data = await res.json();
      const fullUrl = `${window.location.origin}/${data.shortUrl}`;
      setShortenedUrl({ id: data.id, shortLink: fullUrl });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (shortenedUrl) {
      navigator.clipboard.writeText(shortenedUrl.shortLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (view === 'interstitial' && targetUrl) {
    return (
      <HelmetProvider>
        <Interstitial 
          id={window.location.pathname.substring(1)} 
          originalUrl={targetUrl} 
          originalTitle={targetTitle}
          clicks={clickCount} 
        />
      </HelmetProvider>
    );
  }

  return (
    <HelmetProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
        {/* Navigation */}
        <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center w-full sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">SwiftLink</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">How it works</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="bg-indigo-600 text-white px-5 py-2.5 rounded-full hover:bg-indigo-700 transition-colors">Get Started</a>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-6 pt-24 pb-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-slate-800 leading-[0.95]">
                Shorten. Share. <br />
                <span className="text-indigo-600">Monetize.</span>
              </h1>
              <p className="text-lg text-slate-500 max-w-lg leading-relaxed">
                Experience high-performance URL shortening with built-in compliance and smart monetization. 
                Designed for speed, optimized for search.
              </p>

              <form onSubmit={handleShorten} className="relative max-w-lg">
                <div className="bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex">
                  <input
                    type="url"
                    placeholder="Enter your long URL..."
                    className="flex-1 bg-transparent px-4 py-4 focus:outline-none text-slate-800"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-indigo-600 text-white px-8 rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? '...' : 'Shorten'}
                  </button>
                </div>
              </form>

              <AnimatePresence>
                {shortenedUrl && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 bg-white rounded-3xl border border-indigo-100 shadow-xl max-w-lg"
                  >
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                      Your generated link
                    </label>
                      <div className="flex gap-4 items-start">
                        <div className="flex-1 space-y-4">
                          <div className="flex gap-2">
                            <div className="flex-1 bg-slate-50 p-3 rounded-xl font-mono text-sm overflow-hidden text-ellipsis whitespace-nowrap border border-slate-100">
                              {shortenedUrl.shortLink}
                            </div>
                            <button
                              onClick={copyToClipboard}
                              className="bg-slate-900 text-white px-5 py-3 rounded-xl hover:bg-black transition-colors flex items-center gap-2 font-bold text-sm min-w-[120px] justify-center"
                            >
                              {copied ? (
                                <>
                                  <Check className="w-4 h-4 text-green-400" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4" />
                                  Copy Link
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="hidden sm:block p-2 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative">
                          <QRCodeCanvas 
                            value={shortenedUrl.shortLink} 
                            size={84}
                            level="H"
                            includeMargin={false}
                            className="rounded-lg"
                          />
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg scale-0 group-hover:scale-100 transition-transform">
                            <QrCode className="w-3 h-3" />
                          </div>
                        </div>
                      </div>

                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Share with the world</p>
                        {navigator.share && (
                          <button 
                            onClick={handleNativeShare}
                            className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline"
                          >
                            <Share2 className="w-3 h-3" /> More options
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {socialLinks.map((s) => (
                          <a
                            key={s.name}
                            href={s.url(shortenedUrl.shortLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-sm border border-slate-50"
                            style={{ backgroundColor: `${s.color}15`, color: s.color }}
                            title={`Share on ${s.name}`}
                          >
                            <s.icon className="w-5 h-5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="aspect-video bg-white rounded-[40px] shadow-2xl overflow-hidden relative border border-slate-100 p-8 flex flex-col justify-center">
                 <div className="flex items-center gap-4 mb-8">
                   <div className="w-3 h-3 rounded-full bg-red-400"></div>
                   <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                   <div className="w-3 h-3 rounded-full bg-green-400"></div>
                 </div>
                 <div className="space-y-4">
                   <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
                   <div className="h-4 bg-slate-100 rounded-full w-1/2"></div>
                   <div className="h-10 bg-indigo-50 border border-indigo-100 rounded-xl w-full"></div>
                 </div>
                 <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-indigo-600 rounded-full opacity-10 blur-2xl"></div>
              </div>
            </motion.div>
          </div>

          <div className="mt-32 grid md:grid-cols-3 gap-8">
            {[
              { icon: Globe, title: "Optimized Speed", desc: "Redirection nodes engineered for 99.9% uptime and zero latency." },
              { icon: Shield, title: "Enterprise Safety", desc: "Real-time link scanning for malware and malicious redirects." },
              { icon: TrendingUp, title: "Monetization Native", desc: "Seamless ad integration that respects user experience and policy." }
            ].map((f, i) => (
              <div key={i} className="p-10 bg-white rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all group">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-800">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </main>

        <footer className="bg-white border-t border-slate-200 py-12 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="font-bold text-slate-800">SwiftLink</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              © 2026 SwiftLink Architecture. Compliance and Safety Verified.
            </p>
            <div className="flex gap-6 text-xs font-bold uppercase tracking-widest text-slate-400">
              <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Abuse</a>
            </div>
          </div>
        </footer>
      </div>
    </HelmetProvider>
  );
}

