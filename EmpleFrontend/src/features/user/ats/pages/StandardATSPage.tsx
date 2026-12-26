'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, Search, LayoutTemplate, Calculator } from 'lucide-react';
import { useSession } from '@descope/nextjs-sdk/client';
import type { StandardATSResult as StandardATSResultType, ATSAnalysisState } from '../types/ats.types';
import { analyzeStandard } from '../services/ats.service';
import ResumeUploader from '../components/ResumeUploader';
import JobDescriptionInput from '../components/JobDescriptionInput';
import StandardATSResultView from '../components/StandardATSResult';
import { useWallet } from "@/providers/WalletProvider";
import InsufficientCoinsDialog from "@/features/wallet/components/InsufficientCoinsDialog";
import { useNotification } from "@/providers/NotificationProvider";
import AnalysisProgressModal from '../components/AnalysisProgressModal';
import { classifyATSFailure } from '../utils/atsErrors';
import '../styles/ats.css';

function dataURLtoFile(dataUrl: string, name: string, type: string): File {
  const arr = dataUrl.split(',');
  const bstr = atob(arr[1]);
  const u8arr = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8arr[i] = bstr.charCodeAt(i);
  return new File([u8arr], name, { type });
}

export default function StandardATSPage() {
  const router = useRouter();
  const { sessionToken } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [state, setState] = useState<ATSAnalysisState>('idle');
  const [result, setResult] = useState<StandardATSResultType | null>(null);
  const [error, setError] = useState('');

  const { balance, config, refreshWallet } = useWallet();
  const { notifyDeduction, notifyRefund, notifyError } = useNotification();
  const inFlight = useRef(false); // blocks a second submit before React re-renders the loading state
  const [showInsufficientDialog, setShowInsufficientDialog] = useState(false);
  const cost = config?.ATS?.STANDARD_COST || 5;

  const runAnalysis = useCallback(async (resumeFile: File, jd: string, token?: string, providedKey?: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setState('loading');
    setError('');
    setResult(null);

    const idempotencyKey = providedKey || crypto.randomUUID();

    try {
      const data = await analyzeStandard(resumeFile, jd, token, idempotencyKey);
      notifyDeduction("ATS Scanner", "Analysis complete", cost);
      refreshWallet();
      setResult(data);
      setState('success');
    } catch (err) {
      const outcome = classifyATSFailure(err, 'Analysis failed. Please try again.');
      refreshWallet();
      if (outcome.kind === 'insufficient-coins') {
        setShowInsufficientDialog(true);
      } else if (outcome.kind === 'refunded') {
        notifyRefund("Service Unavailable", "Your coins have been restored.", cost);
      } else if (outcome.kind === 'charged-not-refunded') {
        notifyError("Coins not restored", "The analysis failed and your coins could not be returned automatically.");
      }
      setError(outcome.message);
      setState('error');
    } finally {
      inFlight.current = false;
    }
  }, [cost]);

  useEffect(() => {
    try {
      const storedResume = sessionStorage.getItem('ats_resume_data');
      const storedJD = sessionStorage.getItem('ats_job_description');
      if (storedResume && storedJD) {
        const parsed = JSON.parse(storedResume);
        const restored = dataURLtoFile(parsed.data, parsed.name, parsed.type);
        setFile(restored);
        setJobDescription(storedJD);
        runAnalysis(restored, storedJD, sessionToken);
        sessionStorage.removeItem('ats_resume_data');
        sessionStorage.removeItem('ats_job_description');
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  function handleAnalyze() {
    if (state === 'loading') return;
    setError('');
    if (!file) { setError('Please upload your resume.'); return; }
    if (!jobDescription.trim()) { setError('Please paste a job description.'); return; }
    
    if (balance < cost) {
      setShowInsufficientDialog(true);
      return;
    }
    
    runAnalysis(file, jobDescription, sessionToken);
  }

  function handleBack() {
    router.push('/user/ats');
  }

  if (state === 'success' && result) return <StandardATSResultView data={result} onBack={handleBack} />;

  return (
    <div className="ats-page relative">
      <AnalysisProgressModal isOpen={state === 'loading'} mode="standard" />
      
      <button className="ats-page__back" onClick={handleBack}>← Back to ATS Home</button>
      
      <div className="ats-page__header">
        <p className="section-label">Standard ATS</p>
        <h1 className="section-title" style={{ fontSize: 'clamp(28px, 4vw, 42px)' }}>
          Standard Match Analysis
        </h1>
      </div>
      
      <div style={{ maxWidth: '1200px', margin: '0 auto 40px' }}>
        <div className="ats-grid-2">
          <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />
          <ResumeUploader file={file} onFileSelect={setFile} />
        </div>
      </div>
      
      <div style={{ maxWidth: 480, margin: '0 auto 80px' }}>
        <button type="button" className="ats-analyze-btn flex items-center justify-center gap-3" onClick={handleAnalyze} id="ats-standard-analyze" style={{ padding: '24px', fontSize: '20px', borderRadius: 16, width: '100%' }}>
          <div className="flex items-center gap-1.5 text-sm font-bold bg-white/20 px-3 py-1 rounded-lg mr-2">
            🪙 {cost} Coins
          </div>
          <BarChart3 size={24} />
          Analyze Match Score
        </button>
        {error && <div className="ats-error-banner" style={{ marginTop: 16 }}>{error}</div>}
      </div>

      <InsufficientCoinsDialog
        isOpen={showInsufficientDialog}
        onClose={() => setShowInsufficientDialog(false)}
        requiredCoins={cost}
        onRetry={handleAnalyze}
      />

      {/* Informational Cards */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '60px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', marginBottom: '24px', textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>
          How Standard ATS Works
        </h2>
        <div className="ats-grid-3">
          <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(241,90,34,0.1)', color: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Search size={20} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>What We Check</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
              Our engine scans for exact keyword matches, hard skills, tools, and experience markers required by the job description.
            </p>
          </div>
          
          <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(74,222,128,0.1)', color: '#4ade80', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <LayoutTemplate size={20} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Formatting Tips</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
              Avoid complex tables, columns, or graphics. Standard ATS systems prefer simple, single-column text layouts for accurate parsing.
            </p>
          </div>

          <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(124,111,205,0.1)', color: '#7c6fcd', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Calculator size={20} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Score Calculation</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
              Scores are weighted based on keyword coverage (70%) and required years of experience alignment (30%).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
