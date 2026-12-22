const normalizeHeader = (value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const aliases = {
  name: ['fullname', 'name', 'applicantname', 'candidatename'],
  email: ['email', 'emailaddress'],
  phone: ['phone', 'phonenumber', 'mobile'],
  linkedin: ['linkedin', 'linkedinurl', 'linkedinprofile'],
  experience: ['yearsofexperience', 'yearsofworkexperience', 'experience'],
  rate: ['qualificationrate', 'qualificationscore', 'matchrate', 'score'],
  assessment: ['qualificationdescription', 'assessment', 'assessmentdescription', 'evaluation'],
  submittedAt: ['submittedat', 'submitted', 'applicationdate', 'createdat'],
  formMode: ['formmode', 'applicationtype', 'mode']
};

export class CandidateSheetError extends Error {}

function parseCsv(source) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(cell);
      cell = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }

  if (quoted) throw new CandidateSheetError('The applicant spreadsheet contains a malformed CSV record.');

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.trim() !== '')) rows.push(row);
  }

  return rows;
}

function normalizeRate(value) {
  if (!value) return null;
  const text = value.trim();
  const parsed = Number.parseFloat(text.replace('%', ''));
  if (!Number.isFinite(parsed)) return null;
  return text.includes('%') || parsed > 1 ? parsed / 100 : parsed;
}

export async function loadCandidates(fetcher, csvUrl) {
  let response;
  try {
    response = await fetcher(csvUrl, { cache: 'no-store' });
  } catch {
    throw new CandidateSheetError('Could not reach the applicant spreadsheet. Check the connection and try again.');
  }

  if (!response.ok) {
    throw new CandidateSheetError(
      `The applicant spreadsheet returned ${response.status}. Confirm that the sheet is shared with this app.`
    );
  }

  const rows = parseCsv(await response.text());
  const header = rows.shift();
  if (!header) throw new CandidateSheetError('The applicant spreadsheet is empty.');

  const headerIndexes = new Map(header.map((value, index) => [normalizeHeader(value), index]));
  const column = (key) => aliases[key].map(normalizeHeader).map((name) => headerIndexes.get(name)).find((index) => index !== undefined);
  const nameColumn = column('name');

  if (nameColumn === undefined) {
    throw new CandidateSheetError('The spreadsheet needs a candidate name column such as FullName or Name.');
  }

  const value = (cells, key) => {
    const index = column(key);
    return index === undefined ? '' : String(cells[index] ?? '').trim();
  };

  return rows
    .map((cells, index) => {
      const name = value(cells, 'name');
      if (!name) return null;

      const assessment = value(cells, 'assessment');
      return {
        id: `row-${index + 2}`,
        name,
        email: value(cells, 'email'),
        phone: value(cells, 'phone'),
        linkedin: value(cells, 'linkedin'),
        experience: value(cells, 'experience'),
        qualificationRate: normalizeRate(value(cells, 'rate')),
        assessment,
        submittedAt: value(cells, 'submittedAt'),
        formMode: value(cells, 'formMode'),
        status: assessment ? 'Assessed' : 'New'
      };
    })
    .filter(Boolean);
}
