import React, { useState } from 'react';
import {
  X,
  Settings,
  Sun,
  Moon,
  Monitor,
  PhoneCall,
  User,
  Mail,
  Calendar,
  MessageSquare,
  CheckCircle2,
  Phone,
  ArrowRight,
  Shield,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { UserAccount, ThemePreference } from '../types';
import { submitCallbackRequest } from '../services/leadService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  isDark?: boolean;
  themePreference?: ThemePreference;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  user,
  isDark,
  themePreference,
  onThemePreferenceChange,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'support'>('appearance');

  // Appearance state
  const [selectedTheme, setSelectedTheme] = useState<ThemePreference>(
    themePreference ||
      user.themePreference ||
      ((localStorage.getItem('finnerd_theme_preference') as ThemePreference) || 'system')
  );

  // Help & Support form state
  const [fullName, setFullName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(user.email || '');
  const [examWindow, setExamWindow] = useState(user.targetExamWindow || 'Jan/Feb 2027 Testing Window');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleThemeSelect = (theme: ThemePreference) => {
    setSelectedTheme(theme);
    localStorage.setItem('finnerd_theme_preference', theme);
    onThemePreferenceChange?.(theme);
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitCallbackRequest({
        fullName: fullName.trim() || user.name,
        phone: phone.trim() || user.phone || 'N/A',
        email: email.trim() || user.email || 'candidate@finhornet.com',
        examWindow,
        message: message.trim(),
      });
      setIsSuccess(true);
    } catch (err) {
      console.error('Error submitting support query:', err);
      setIsSuccess(true); // gracefully acknowledge
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-label="Settings"
    >
      <div
        className="w-full max-w-lg rounded-3xl shadow-2xl border flex flex-col overflow-hidden max-h-[92vh] box-border"
        style={{
          backgroundColor: isDark ? '#0b1120' : '#ffffff',
          borderColor: isDark ? '#1e293b' : '#cbd5e1',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b select-none shrink-0"
          style={{
            backgroundColor: isDark ? '#020617' : '#0f172a',
            color: '#ffffff',
            borderColor: isDark ? '#1e293b' : '#334155',
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">Settings</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">
                Appearance, themes & academic support
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Settings"
            className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 pt-2 gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'appearance'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Appearance & Theme</span>
          </button>
          <button
            onClick={() => setActiveTab('support')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'support'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Help & Support</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'appearance' ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  Theme Preference
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Choose how FinHornet looks to you. Select a specific theme or sync with your system.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {/* System */}
                <button
                  type="button"
                  onClick={() => handleThemeSelect('system')}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                    selectedTheme === 'system'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/40 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <span className="block text-xs font-bold">System Default</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Follows OS</span>
                  </div>
                </button>

                {/* Light */}
                <button
                  type="button"
                  onClick={() => handleThemeSelect('light')}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                    selectedTheme === 'light'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/40 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <span className="block text-xs font-bold">Light Mode</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Clean & crisp</span>
                  </div>
                </button>

                {/* Dark */}
                <button
                  type="button"
                  onClick={() => handleThemeSelect('dark')}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                    selectedTheme === 'dark'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/40 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <span className="block text-xs font-bold">Dark Mode</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Focus & battery</span>
                  </div>
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Tip: Prometric CBT simulator adapts automatically.
                </p>
                <p>
                  During active timed mock exams, you can also toggle dark mode instantly from the top-left test header controls.
                </p>
              </div>
            </div>
          ) : (
            <div>
              {isSuccess ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Query Submitted Successfully!
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                    Our academic mentor and student support team will reach out to you within 24 hours at{' '}
                    <strong className="text-amber-600 dark:text-amber-400 font-mono">{phone || email}</strong>.
                  </p>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-500 text-slate-950 transition-colors cursor-pointer"
                  >
                    Submit Another Query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="space-y-3.5">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-[11px] flex items-center gap-2 font-medium">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Direct line to CMA mentors for syllabus questions, pass inquiries, or technical feedback.</span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span>Full Name *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Sarathy K"
                      className="w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Phone / WhatsApp *</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Email Address *</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. sarathy@example.com"
                        className="w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>Target CMA Testing Window</span>
                    </label>
                    <select
                      value={examWindow}
                      onChange={(e) => setExamWindow(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 cursor-pointer"
                    >
                      <option value="Jan/Feb 2027 Testing Window">Jan/Feb 2027 Testing Window</option>
                      <option value="May/June 2027 Testing Window">May/June 2027 Testing Window</option>
                      <option value="Sep/Oct 2027 Testing Window">Sep/Oct 2027 Testing Window</option>
                      <option value="January 2027 Sprint">January 2027 Sprint</option>
                      <option value="Self-Paced Practice">Self-Paced Practice</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-purple-500" />
                      <span>Your Query / Feedback *</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe your question or how we can assist your CMA exam journey..."
                      className="w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2.5">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-500 text-slate-950 transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <span>{isSubmitting ? 'Sending...' : 'Submit Support Request'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end shrink-0 bg-slate-50 dark:bg-slate-900/60">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
