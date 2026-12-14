import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';

declare global { interface Window { VOCAB: any[]; VERBS: any[]; VERB_CONJUGATIONS: any[]; } }

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell.length === 0) quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); if (row.some(v => v.length)) rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

async function loadVocabulary(): Promise<void> {
  const response = await fetch('assets/data/vocabulary.csv');
  if (!response.ok) throw new Error('Неуспешно зареждане на речника: ' + response.status);
  const rows = parseCsv(await response.text());
  const headers = rows.shift() || [];
  const index = (name: string) => headers.indexOf(name);
  window.VOCAB = rows.map(row => {
    const unit = Number(row[index('unit')]);
    return [unit, row[index('spanish')], row[index('bulgarian')], ...row];
  }).filter(row => Number.isInteger(row[0]));
}

async function loadVerbData(): Promise<void> {
  const [verbsResponse, conjugationsResponse] = await Promise.all([
    fetch('assets/data/verbs.csv'),
    fetch('assets/data/verb_conjugations.csv')
  ]);
  if (!verbsResponse.ok || !conjugationsResponse.ok) {
    throw new Error('Данните за глаголите не можаха да се заредят.');
  }
  const parseObjects = async (response: Response) => {
    const rows = parseCsv(await response.text());
    const headers = rows.shift() || [];
    return rows.map(row => Object.fromEntries(headers.map((header, i) => [header, row[i] || ''])));
  };
  [window.VERBS, window.VERB_CONJUGATIONS] = await Promise.all([
    parseObjects(verbsResponse), parseObjects(conjugationsResponse)
  ]);
}

Promise.all([loadVocabulary(), loadVerbData()])
  .then(() => bootstrapApplication(AppComponent, {
    providers: [provideRouter([{ path: '**', component: AppComponent }]), provideAnimations()]
  }))
  .catch(error => {
    console.error(error);
    document.querySelector('app-root')!.innerHTML = '<p style="padding:24px">Речникът не можа да се зареди. Моля, презареди страницата.</p>';
  });
