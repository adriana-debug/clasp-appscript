import { env } from '$env/dynamic/private';
import { CandidateSheetError, loadCandidates } from '../lib/server/candidate-data.js';

const sheetId = env.GOOGLE_SHEETS_ID?.trim() || '';
const gid = env.GOOGLE_SHEETS_GID?.trim() || '0';
const sheetUrl = sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit?usp=sharing&gid=${gid}#gid=${gid}` : '';
const csvUrl = sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${encodeURIComponent(gid)}` : '';

export async function load({ fetch, setHeaders }) {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!sheetId) {
    return {
      candidates: [],
      sourceError: 'Set GOOGLE_SHEETS_ID in your local .env to connect applicant data.',
      sheetUrl
    };
  }

  try {
    return { candidates: await loadCandidates(fetch, csvUrl), sourceError: '', sheetUrl };
  } catch (error) {
    if (!(error instanceof CandidateSheetError)) throw error;
    console.error('Unable to load applicant records from Google Sheets:', error.message);
    return { candidates: [], sourceError: error.message, sheetUrl };
  }
}
