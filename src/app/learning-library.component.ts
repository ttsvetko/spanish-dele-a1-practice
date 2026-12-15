import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ContentTestEntry, GrammarTopic, LearningContentCatalog, LearningLevel, LearningLevelEntry } from './learning-content.models';
import { LearningContentService } from './learning-content.service';

@Component({
  selector: 'app-learning-library',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './learning-library.component.html',
  styleUrl: './learning-library.component.scss'
})
export class LearningLibraryComponent implements OnInit, OnChanges {
  @Input() initialLevel: string | null = null;
  @Input() initialTopicId: string | null = null;
  @Output() openTest = new EventEmitter<ContentTestEntry>();
  @Output() levelSelected = new EventEmitter<string>();
  @Output() topicSelected = new EventEmitter<string>();
  @Output() levelUnavailable = new EventEmitter<void>();
  catalog: LearningContentCatalog | null = null;
  selectedLevel: LearningLevel | null = null;
  selectedTopic: GrammarTopic | null = null;
  grammarHtml = '';
  loading = true;
  error = '';

  constructor(private content: LearningContentService, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void { void this.load(); }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.catalog && (changes['initialLevel'] || changes['initialTopicId'])) void this.syncInputs();
  }

  private async load(): Promise<void> {
    try {
      this.catalog = await this.content.loadCatalog();
      await this.syncInputs();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Учебното съдържание не можа да бъде заредено.';
    } finally { this.loading = false; this.changeDetector.markForCheck(); }
  }

  private async syncInputs(): Promise<void> {
    if (!this.catalog) return;
    if (!this.initialLevel) {
      this.selectedLevel = null;
      this.selectedTopic = null;
      this.grammarHtml = '';
      return;
    }
    const level = this.levels.find(item => item.id === this.initialLevel && item.status === 'available');
    if (!level) { this.levelUnavailable.emit(); return; }
    this.selectedLevel = level.id;
    const topic = this.initialTopicId ? level.grammar.find(item => item.id === this.initialTopicId) : level.grammar[0];
    if (topic) this.selectGrammar(topic, false);
    else { this.selectedTopic = null; this.grammarHtml = ''; }
  }

  get levels(): LearningLevelEntry[] { return this.catalog?.levels || []; }
  get activeLevel(): LearningLevelEntry | undefined { return this.selectedLevel ? this.levels.find(level => level.id === this.selectedLevel) : undefined; }

  async selectLevel(level: LearningLevelEntry, notify = true): Promise<void> {
    if (level.status !== 'available') return;
    this.selectedLevel = level.id;
    if (notify) this.levelSelected.emit(level.id);
    this.selectedTopic = null;
    this.grammarHtml = '';
    this.error = '';
    if (level.grammar.length) this.selectGrammar(level.grammar[0], false);
  }

  selectGrammar(topic: GrammarTopic, notify = true): void {
    this.selectedTopic = topic;
    if (notify) this.topicSelected.emit(topic.id);
    this.error = '';
    this.grammarHtml = topic.html;
    this.changeDetector.markForCheck();
  }
}
