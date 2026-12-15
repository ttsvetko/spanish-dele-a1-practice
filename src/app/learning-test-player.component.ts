import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LearningContentService } from './learning-content.service';
import { LearningQuestion, LearningTest } from './learning-content.models';

@Component({
  selector: 'app-learning-test-player',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './learning-test-player.component.html',
  styleUrl: './learning-test-player.component.scss'
})
export class LearningTestPlayerComponent implements OnInit {
  @Output() completed = new EventEmitter<{ testId: string; level: string; unitId?: string; title: string; score: number; maxScore: number; percentage: number; date: string }>();
  @Input() testPath = 'assets/content/tests/A1/question-types-demo.md';
  test: LearningTest | null = null;
  loading = true;
  error = '';
  submitted = false;
  visibleHints: Record<string, boolean> = {};
  answers: Record<string, any> = {};
  score = 0;
  maxScore = 0;

  constructor(private content: LearningContentService, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void { void this.loadTest(); }

  private async loadTest(): Promise<void> {
    try {
      this.test = await this.content.loadTest(this.testPath);
      this.initializeAnswers();
    }
    catch (error) { this.error = error instanceof Error ? error.message : 'Тестът не можа да бъде зареден.'; }
    finally {
      this.loading = false;
      this.changeDetector.markForCheck();
    }
  }

  getQuestion(id: string): LearningQuestion | undefined {
    return this.test?.questions.find(question => question.id === id);
  }

  toggleMultiple(questionId: string, optionId: string, checked: boolean): void {
    const selected = new Set<string>((this.answers[questionId] as string[]) || []);
    checked ? selected.add(optionId) : selected.delete(optionId);
    this.answers[questionId] = [...selected];
  }

  setBlank(questionId: string, blankId: string, value: string): void {
    this.answers[questionId] = { ...(this.answers[questionId] || {}), [blankId]: value };
  }

  fillPrompt(text: string): string { return text.replace(/\\{\\{[^}]+\\}\\}/g, '_____'); }

  toggleHint(questionId: string): void { this.visibleHints[questionId] = !this.visibleHints[questionId]; }

  matchingOptions(questionId: string): string[] {
    const question = this.getQuestion(questionId);
    return question?.type === 'matching' ? question.pairs.map(pair => pair.right).reverse() : [];
  }

  matchingTaken(questionId: string, right: string, currentPairId: string): boolean {
    const selected = this.answers[questionId] || {};
    return Object.entries(selected).some(([pairId, value]) => pairId !== currentPairId && value === right);
  }

  setMatching(questionId: string, pairId: string, right: string): void {
    this.answers[questionId] = { ...(this.answers[questionId] || {}), [pairId]: right };
  }

  setCategory(questionId: string, itemId: string, categoryId: string): void {
    this.answers[questionId] = { ...(this.answers[questionId] || {}), [itemId]: categoryId };
  }

  moveItem(questionId: string, itemId: string, direction: -1 | 1): void {
    const question = this.getQuestion(questionId);
    if (!question || question.type !== 'ordering') return;
    const order = [...((this.answers[questionId] as string[]) || question.items.map(item => item.id))];
    const index = order.indexOf(itemId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    this.answers[questionId] = order;
  }

  orderingText(questionId: string, itemId: string): string {
    const question = this.getQuestion(questionId);
    return question?.type === 'ordering' ? question.items.find(item => item.id === itemId)?.text || '' : '';
  }

  orderedItems(questionId: string): string[] {
    const question = this.getQuestion(questionId);
    if (!question || question.type !== 'ordering') return [];
    return (this.answers[questionId] as string[]) || question.items.map(item => item.id);
  }

  grade(): void {
    if (!this.test || this.submitted) return;
    let earned = 0;
    let possible = 0;
    for (const question of this.test.questions) {
      possible += question.points;
      earned += this.gradeQuestion(question);
    }
    this.score = Math.round(earned * 100) / 100;
    this.maxScore = possible;
    this.submitted = true;
    this.completed.emit({
      testId: this.test.id,
      level: this.test.level,
      unitId: this.test.unitId,
      title: this.test.title,
      score: this.score,
      maxScore: this.maxScore,
      percentage: this.maxScore ? Math.round((this.score / this.maxScore) * 100) : 0,
      date: new Date().toISOString()
    });
  }

  private gradeQuestion(question: LearningQuestion): number {
    const answer = this.answers[question.id];
    const exact = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    switch (question.type) {
      case 'single-choice': case 'dropdown': return answer === question.correctOptionId ? question.points : 0;
      case 'multiple-choice': {
        const selected = [...((answer as string[]) || [])].sort();
        const correct = [...question.correctOptionIds].sort();
        return exact(selected, correct) ? question.points : 0;
      }
      case 'short-answer': {
        const normalize = (value: string) => {
          let result = value;
          if (!question.normalization?.caseSensitive) result = result.toLocaleLowerCase('es');
          if (question.normalization?.accentSensitive === false) result = result.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
          if (question.normalization?.trimWhitespace !== false) result = result.trim();
          if (question.normalization?.ignoreRepeatedWhitespace) result = result.replace(/\\s+/g, ' ');
          if (question.normalization?.ignoreFinalPunctuation) result = result.replace(/[.!?¿¡]+$/, '');
          return result;
        };
        const value = String(answer || '');
        return question.acceptedAnswers.some(candidate => normalize(value) === normalize(candidate)) ? question.points : 0;
      }
      case 'fill-in-the-blanks': {
        const correct = question.blanks.filter(blank => blank.acceptedAnswers.some(value => value.trim().toLocaleLowerCase('es') === String(answer?.[blank.id] || '').trim().toLocaleLowerCase('es'))).length;
        return question.blanks.length ? question.points * correct / question.blanks.length : 0;
      }
      case 'matching': {
        const correct = question.pairs.filter(pair => answer?.[pair.id] === pair.right).length;
        return question.pairs.length ? question.points * correct / question.pairs.length : 0;
      }
      case 'ordering': {
        const order = (answer as string[]) || question.items.map(item => item.id);
        const correct = order.filter((id, index) => id === question.correctOrder[index]).length;
        return question.correctOrder.length ? question.points * correct / question.correctOrder.length : 0;
      }
      case 'true-false': return answer === question.correctValue ? question.points : 0;
      case 'categorization': {
        const correct = question.items.filter(item => answer?.[item.id] === item.correctCategoryId).length;
        return question.items.length ? question.points * correct / question.items.length : 0;
      }
    }
    return 0;
  }

  questionScore(question: LearningQuestion): number {
    if (!this.submitted) return 0;
    return Math.round(this.gradeQuestion(question) * 100) / 100;
  }

  private initializeAnswers(): void {
    this.answers = {};
    for (const question of this.test?.questions ?? []) {
      if (question.type === 'ordering') {
        this.answers[question.id] = question.items.map(item => item.id).reverse();
      }
    }
  }

  restart(): void {
    this.initializeAnswers();
    this.visibleHints = {};
    this.submitted = false;
    this.score = 0;
    this.maxScore = 0;
  }
}