'use client';

import { useState, useEffect } from 'react';
import SlideDrawer from '@/shared/components/ui/SlideDrawer';
import { submitRequest, getMyRequests } from '../services/requests.service';
import { Clock, CheckCircle2, Send, History } from 'lucide-react';

interface RequestFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const inputClass = "w-full p-3 border rounded-xl focus:ring-1 focus:ring-[var(--orange)] focus:border-[var(--orange)] outline-none transition-all placeholder:text-gray-500 text-sm";
const inputStyle = { background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)' };
const labelClass = "text-sm font-semibold";
const labelStyle = { color: 'var(--muted)' };

export default function RequestFormDrawer({ isOpen, onClose }: RequestFormDrawerProps) {
  const [tab, setTab] = useState<'new' | 'history'>('new');
  const [form, setForm] = useState({ title: '', description: '', name: '', contact: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showThankYou, setShowThankYou] = useState(false);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const fetchMyRequests = async () => {
    try {
      setLoadingRequests(true);
      const res = await getMyRequests();
      if (res.success) {
        setMyRequests(res.data || []);
      }
    } catch {
      // Ignore background fetch error
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMyRequests();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const resetAndClose = () => {
    setForm({ title: '', description: '', name: '', contact: '', email: '' });
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.title.trim() || !form.description.trim() || !form.name.trim() || !form.contact.trim() || !form.email.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await submitRequest(form);
      setForm({ title: '', description: '', name: '', contact: '', email: '' });
      fetchMyRequests();
      setTab('history');
      setShowThankYou(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SlideDrawer isOpen={isOpen} onClose={resetAndClose} title="Contact Admin" width="md">
        <div className="p-5 space-y-4">
          {/* Tabs */}
          <div className="flex gap-2 p-1 rounded-xl bg-[var(--surface2)] border border-[var(--border)]">
            <button
              onClick={() => setTab('new')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                tab === 'new'
                  ? 'bg-[var(--orange)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <Send size={13} />
              New Request
            </button>
            <button
              onClick={() => {
                setTab('history');
                fetchMyRequests();
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
                tab === 'history'
                  ? 'bg-[var(--orange)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <History size={13} />
              My Requests {myRequests.length > 0 && `(${myRequests.length})`}
            </button>
          </div>

          {tab === 'new' ? (
            <div className="space-y-4">
              <p className="text-sm" style={{ color: 'var(--muted2)' }}>
                Have a question or issue? Send a request and the admin will get back to you.
              </p>

              {error && (
                <div className="p-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className={labelClass} style={labelStyle}>Title</label>
                <input type="text" name="title" value={form.title} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="Brief summary of your request" />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass} style={labelStyle}>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} style={inputStyle} placeholder="Describe your issue or question in detail" />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass} style={labelStyle}>Your Name</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="John Doe" />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass} style={labelStyle}>Contact Number</label>
                <input type="text" name="contact" value={form.contact} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="+91 98765 43210" />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass} style={labelStyle}>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="john@example.com" />
              </div>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-3 rounded-xl font-semibold transition-opacity disabled:opacity-60 shadow-md shadow-orange-500/20"
                style={{ background: 'var(--orange)', color: '#fff' }}
              >
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {loadingRequests ? (
                <div className="py-8 text-center text-sm text-[var(--muted2)]">
                  Loading requests…
                </div>
              ) : myRequests.length === 0 ? (
                <div className="py-12 text-center rounded-xl bg-[var(--surface2)] border border-[var(--border)] p-6">
                  <p className="text-sm font-medium text-[var(--muted)]">No requests submitted yet.</p>
                  <button
                    onClick={() => setTab('new')}
                    className="mt-3 text-xs font-semibold text-[var(--orange)] hover:underline"
                  >
                    Submit your first request
                  </button>
                </div>
              ) : (
                myRequests.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface2)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-[var(--text)] leading-snug">
                        {req.title}
                      </h4>
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize flex-shrink-0"
                        style={{
                          background: req.status === 'resolved' ? 'rgba(34,197,94,0.1)' : 'rgba(241,90,34,0.1)',
                          color: req.status === 'resolved' ? '#22c55e' : 'var(--orange)',
                          border: `1px solid ${req.status === 'resolved' ? 'rgba(34,197,94,0.2)' : 'rgba(241,90,34,0.2)'}`
                        }}
                      >
                        {req.status === 'resolved' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--muted)] line-clamp-3 leading-relaxed">
                      {req.description}
                    </p>

                    <div className="pt-2 border-t border-[var(--border)]/50 flex items-center justify-between text-[11px] text-[var(--muted2)]">
                      <span>{new Date(req.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span>{req.email}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </SlideDrawer>

      {showThankYou && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl p-6 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>Thank you for submitting!</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
              Your request has been saved and the admin will review it shortly.
            </p>
            <button
              onClick={() => setShowThankYou(false)}
              className="w-full py-2.5 rounded-xl font-semibold"
              style={{ background: 'var(--orange)', color: '#fff' }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
