import { Injectable } from '@angular/core';
import { GrammarDocument, LearningContentCatalog, LearningTest } from './learning-content.models';

const TESTS_ROOT = 'assets/content/tests/';
const GRAMMAR_ROOT = 'assets/content/lessons/';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Невалидно поле "' + field + '" в тестовия файл.');
  return value;
}

@Injectable({ providedIn: 'root' })
export class LearningContentService {
  async loadCatalog(): Promise<LearningContentCatalog> {
    const response = await fetch(new URL('assets/content/catalog.generated.json', document.baseURI));
    if (!response.ok) throw new Error('Генерираният учебен каталог не можа да бъде зареден (' + response.status + ').');
    const raw: unknown = await response.json();
    if (!isRecord(raw) || raw['schemaVersion'] !== 1 || !Array.isArray(raw['levels'])) {
      throw new Error('Генерираният учебен каталог е с невалидна структура.');
    }
    const levelIds = new Set<string>();
    const contentIds = new Set<string>();
    for (const [index, item] of raw['levels'].entries()) {
      if (!isRecord(item)) throw new Error('Невалидно ниво в генерирания каталог.');
      const id = requireString(item['id'], 'levels[' + index + '].id');
      if (!/^[A-Z][A-Z0-9-]*$/.test(id) || levelIds.has(id)) throw new Error('Невалидно или дублирано ниво: ' + id);
      levelIds.add(id);
      if (item['status'] !== 'available') throw new Error('Невалиден статус за ниво ' + id + '.');
      if (!Array.isArray(item['units']) || !Array.isArray(item['grammar']) || !Array.isArray(item['tests'])) {
        throw new Error('Липсва списък с единици, граматика или тестове за ' + id + '.');
      }
      const unitIds = new Set<string>();
      for (const unit of item['units']) {
        if (!isRecord(unit)) throw new Error('Невалидна единица в ниво ' + id + '.');
        const unitId = requireString(unit['id'], 'units.id');
        requireString(unit['title'], 'units.title');
        if (unitIds.has(unitId)) throw new Error('Дублирана единица: ' + unitId);
        unitIds.add(unitId);
      }
      for (const collection of ['grammar', 'tests']) {
        for (const entry of item[collection] as unknown[]) {
          if (!isRecord(entry)) throw new Error('Невалиден запис в ' + collection + '.');
          const entryId = requireString(entry['id'], collection + '.id');
          if (contentIds.has(entryId)) throw new Error('Дублирано ID на учебно съдържание: ' + entryId);
          contentIds.add(entryId);
          requireString(entry['title'], collection + '.title');
          const path = requireString(entry['path'], collection + '.path');
          const root = collection === 'grammar' ? GRAMMAR_ROOT : TESTS_ROOT;
          if (!path.startsWith(root + id + '/') || !/^[A-Za-z0-9._/-]+$/.test(path) || path.includes('..') || !path.endsWith('.md')) {
            throw new Error('Невалиден път в каталога: ' + path);
          }
          if (entry['unitId'] !== undefined && (typeof entry['unitId'] !== 'string' || !unitIds.has(entry['unitId']))) {
            throw new Error('Невалиден unitId в ' + path + '.');
          }
        }
      }
    }
    return raw as unknown as LearningContentCatalog;
  }
}
