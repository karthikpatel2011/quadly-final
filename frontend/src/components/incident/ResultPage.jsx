import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import Logo from '../Logo.jsx';
import './incident.css';

/* The Results screen (placeholder until the full report lands): the locked
   verdict, the hidden checks it ran, and the night's stats. */

export default function ResultPage() {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | empty | error
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => { document.title = 'Quadly — Results'; }, []);

  useEffect(() => {
    apiFetch('/incident/result')
      .then((res) => { setResult(res.result); setStatus('ready'); })
      .catch((e) => {
        if (e.message.includes('No result yet')) setStatus('empty');
        else { setErrMsg(e.message); setStatus('error'); }
      });
  }, []);

  return (
    <main className="inc inc-results">
      <header className="inc-results__top">
        <a className="inc-top__brand" href="/"><Logo /></a>
        <span className="inc-results__date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </header>

      {status === 'loading' && (
        <div className="inc--center inc-results__body" aria-busy="true">
          <span className="inc-spinner" aria-label="Loading your result" />
        </div>
      )}

      {status === 'empty' && (
        <div className="inc-results__body">
          <h1 className="inc-results__verdict">No result yet</h1>
          <p className="inc-results__note">Finish tonight’s incident and your result lands here.</p>
          <a className="inc-btn inc-btn--accent" href="/app">Open tonight’s incident</a>
        </div>
      )}

      {status === 'error' && (
        <div className="inc-results__body">
          <h1 className="inc-results__verdict">Couldn’t load your result</h1>
          <p className="inc-results__note">{errMsg}</p>
          <a className="inc-btn inc-btn--ghost" href="/app">Back to the console</a>
        </div>
      )}

      {status === 'ready' && result && (
        <div className="inc-results__body">
          <p className="inc-label">{result.severity} · {result.title}</p>
          <h1 className={`inc-results__verdict ${result.passed ? 'is-pass' : 'is-soft'}`}>
            {result.passed ? 'You fixed it.' : `${result.score} of ${result.of} — not yet.`}
          </h1>
          {result.auto && (
            <p className="inc-results__note">
              Time ran out — we submitted the last fix you had applied.
            </p>
          )}

          <div className="inc-results__checks">
            {result.checks.map((c) => (
              <div key={c.id} className="inc-checkrow">
                <span className={`inc-checkrow__dot ${c.pass ? 'is-pass' : 'is-fail'}`} aria-hidden="true">
                  {c.pass ? '✓' : '✕'}
                </span>
                <span className="inc-checkrow__name">{c.name}</span>
                <span className={`inc-checkrow__state ${c.pass ? 'is-pass' : 'is-fail'}`}>{c.pass ? 'Pass' : 'Fail'}</span>
              </div>
            ))}
          </div>

          <div className="inc-results__stats">
            <span className="inc-fact"><b>AI messages</b>{result.aiUsed}</span>
            <span className="inc-fact"><b>Tabs opened</b>{result.tabsOpened} of 8</span>
            <span className="inc-fact"><b>Clues seen</b>{result.cluesViewed} of 4</span>
            <span className="inc-fact"><b>Submitted</b>{new Date(result.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>

          <p className="inc-results__note">
            Full report — what the fix should have been, and how seniors read this
            incident — arrives with the morning recap.
          </p>
          <a className="inc-btn inc-btn--ghost" href="/app">Back to the console</a>
        </div>
      )}
    </main>
  );
}
