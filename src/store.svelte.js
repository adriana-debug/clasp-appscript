import { browser } from '$app/environment';

const KEY = 'ats-v1';
let saved;
if (browser) {
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
}
export const db = $state(saved ?? { reqs: [], jobs: [], audit: [], seq: 0, role: 'Recruiter' });
export const save = () => {
  if (browser) localStorage.setItem(KEY, JSON.stringify($state.snapshot(db)));
};
export const today = () => new Date().toLocaleDateString('en-CA');
export const nextId = (p) => `${p}-${String(++db.seq).padStart(4, '0')}`;
export const log = (what) => db.audit.unshift({ at: new Date().toLocaleString(), by: db.role, what });
export const canApprove = () => ['Hiring Manager', 'Recruitment Manager'].includes(db.role);
export const used = (reqId) => db.jobs.filter((j) => j.reqId === reqId && j.status !== 'Cancelled').reduce((n, j) => n + j.positions, 0);
