import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';

export function ContactPage() {
  const { showToast } = useSkillPro();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Worker Support');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
    showToast('Thank you! Your message has been noted.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-sm font-semibold text-blue-700">Contact & Support</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A]">
          Get in Touch with SkillPro AI
        </h1>
        <p className="text-slate-600">
          Questions about Recognition of Prior Learning, assessor onboarding, or demonstration setup? Send us a note.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm text-[#0B1F3A]">Email Support</p>
                <p className="text-sm text-slate-600">support@skillpro-ai.demo</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm text-[#0B1F3A]">Helpline (Sample)</p>
                <p className="text-sm text-slate-600">1800-000-26242 (Mon–Sat, 9am–6pm)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm text-[#0B1F3A]">Programme Reference</p>
                <p className="text-sm text-slate-600">
                  Ministry of Skill Development and Entrepreneurship (MSDE) · Problem Statement ID 26242
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <h2 className="font-display text-xl font-bold text-emerald-950">Message Received</h2>
              <p className="text-sm text-emerald-800">
                Thank you, {name}. This demonstration enquiry about <strong>{topic}</strong> has been recorded locally.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="c-name" className="block text-sm font-semibold text-[#0B1F3A]">Full Name *</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="c-email" className="block text-sm font-semibold text-[#0B1F3A]">Email or Phone</label>
                  <input
                    id="c-email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-topic" className="block text-sm font-semibold text-[#0B1F3A]">Topic</label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm bg-white focus:border-blue-700 outline-none"
                >
                  <option>Worker Support</option>
                  <option>Assessor Onboarding</option>
                  <option>NSQF Standards Query</option>
                  <option>Hackathon Demonstration Feedback</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-msg" className="block text-sm font-semibold text-[#0B1F3A]">Message *</label>
                <textarea
                  id="c-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you?"
                  className="w-full p-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer w-full sm:w-auto"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
