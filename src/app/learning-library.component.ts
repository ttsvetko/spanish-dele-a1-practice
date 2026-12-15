import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentTestEntry, GrammarDocument, GrammarTopic, LearningContentCatalog, LearningLevel, LearningLevelEntry } from './learning-content.models';
import { LearningContentService } from './learning-content.service';

@Component({
  selector: 'app-learning-library',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './learning-library.component.html',
  styleUrl: './learning-library.component.scss'
})
export class LearningLibraryComponent implements OnInit {
  @Input() initialLevel: string | null = null;
  @Input() initialTopicId: string | null = null;
  @Output() openTest = new EventEmitter<ContentTestEntry>();
  @Output() levelSelected = new EventEmitter<string>();
  @Output() topicSelected = new EventEmitter<string>();
  @Output() levelUnavailable = new EventEmitter<void>();
  catalog: LearningContentCatalog | null = null;
  selectedLevel: LearningLevel | null = null;
  selectedTopic: GrammarTopic | null = null;
  grammar: GrammarDocument | null = null;
  loading = true;
  grammarLoading = false;
  error = '';

  constructor(private content: LearningContentService, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void { void this.load(); }

  private async load(): Promise<void> {
    try {
      this.catalog = await this.content.loadCatalog();
      if (this.initialLevel) {
        const saved = this.levels.find(level => level.id === this.initialLevel && level.status === 'available');
        if (saved) { await this.selectLevel(saved, false); if (this.initialTopicId) { const topic = saved.grammar.find(item => item.id === this.initialTopicId); if (topic) await this.selectGrammar(topic, false); else this.levelUnavailable.emit(); } }
        else this.levelUnavailable.emit();
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Учебното съдържание не можа да бъде заредено.';
    } finally { this.loading = false; this.changeDetector.markForCheck(); }
  }

  get levels(): LearningLevelEntry[] { return this.catalog?.levels || []; }
  get activeLevel(): LearningLevelEntry | undefined { return this.selectedLevel ? this.levels.find(level => level.id === this.selectedLevel) : undefined; }

  async selectLevel(level: LearningLevelEntry, notify = true): Promise<void> {
    if (level.status !== 'available') return;
    this.selectedLevel = level.id;
    if (notify) this.levelSelected.emit(level.id);
    this.selectedTopic = null;
    this.grammar = null;
    this.error = '';
    if (level.grammar.length) await this.selectGrammar(level.grammar[0]);
  }

  async selectGrammar(topic: GrammarTopic, notify = true): Promise<void> {
    this.selectedTopic = topic;
    if (notify) this.topicSelected.emit(topic.id);
    this.grammarLoading = true;
    this.error = '';
    try { this.grammar = await this.content.loadGrammar(topic.path); }
    catch (error) { this.error = error instanceof Error ? error.message : 'Граматичният материал не можа да бъде зареден.'; }
    finally { this.grammarLoading = false; this.changeDetector.markForCheck(); }
  }

  renderMarkdown(markdown: string): string {
    const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const inline = (value: string) => escape(value)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(new RegExp('\\*\\*([^*]+)\\*\\*', 'g'), '<strong>$1</strong>')
      .replace(new RegExp('\\*([^*]+)\\*', 'g'), '<em>$1</em>');
    const lines = markdown.split(/\r?\n/);
    const html: string[] = [];
    let paragraph: string[] = [];
    let listOpen = false;
    const flushParagraph = () => {
      if (paragraph.length) { html.push('<p>' + inline(paragraph.join(' ')) + '</p>'); paragraph = []; }
    };
    const closeList = () => { if (listOpen) { html.push('</ul>'); listOpen = false; } };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) { flushParagraph(); closeList(); continue; }
      if (/^\|.*\|$/.test(line)) {
        flushParagraph(); closeList();
        const rows: string[][] = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
          const cells = lines[i].trim().slice(1, -1).split('|').map(cell => cell.trim());
          if (!cells.every(cell => /^:?-{3,}:?$/.test(cell))) rows.push(cells);
          i++;
        }
        i--;
        if (rows.length) {
          html.push('<div class="markdown-table-wrap"><table><thead><tr>' + rows[0].map(cell => '<th>' + inline(cell) + '</th>').join('') + '</tr></thead><tbody>' +
            rows.slice(1).map(row => '<tr>' + row.map(cell => '<td>' + inline(cell) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
        }
        continue;
      }
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) { flushParagraph(); closeList(); const level = heading[1].length; html.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>'); continue; }
      if (/^-\s+/.test(line)) {
        flushParagraph();
        if (!listOpen) { html.push('<ul>'); listOpen = true; }
        html.push('<li>' + inline(line.replace(/^-\s+/, '')) + '</li>');
        continue;
      }
      closeList();
      paragraph.push(line);
    }
    flushParagraph(); closeList();
    return html.join('');
  }
}
