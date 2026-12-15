export type LearningLevel = string;
export interface LearningTest { schemaVersion: 1; id: string; level: LearningLevel; unitId?: string; title: string; description?: string; order?: number; questions: LearningQuestion[]; }
export interface BaseQuestion { id: string; prompt: string; points: number; hint?: string; feedback: string; }
export interface ChoiceOption { id: string; text: string; }
export interface SingleChoiceQuestion extends BaseQuestion { type: 'single-choice' | 'dropdown'; options: ChoiceOption[]; correctOptionId: string; }
export interface MultipleChoiceQuestion extends BaseQuestion { type: 'multiple-choice'; options: ChoiceOption[]; correctOptionIds: string[]; }
export interface ShortAnswerQuestion extends BaseQuestion { type: 'short-answer'; acceptedAnswers: string[]; normalization?: { caseSensitive?: boolean; accentSensitive?: boolean; trimWhitespace?: boolean; ignoreRepeatedWhitespace?: boolean; ignoreFinalPunctuation?: boolean; }; }
export interface FillInTheBlanksQuestion extends BaseQuestion { type: 'fill-in-the-blanks'; text: string; blanks: Array<{ id: string; acceptedAnswers: string[] }>; }
export interface MatchingQuestion extends BaseQuestion { type: 'matching'; pairs: Array<{ id: string; left: string; right: string }>; }
export interface OrderingQuestion extends BaseQuestion { type: 'ordering'; items: Array<{ id: string; text: string }>; correctOrder: string[]; }
export interface TrueFalseQuestion extends BaseQuestion { type: 'true-false'; correctValue: boolean; }
export interface CategorizationQuestion extends BaseQuestion { type: 'categorization'; categories: Array<{ id: string; label: string }>; items: Array<{ id: string; text: string; correctCategoryId: string }>; }
export type LearningQuestion = SingleChoiceQuestion | MultipleChoiceQuestion | ShortAnswerQuestion | FillInTheBlanksQuestion | MatchingQuestion | OrderingQuestion | TrueFalseQuestion | CategorizationQuestion;

export interface GrammarTopic { id: string; title: string; unitId: string; order?: number; description?: string; html: string; path: string; }
export interface ContentTestEntry { id: string; title: string; description?: string; unitId?: string; order?: number; content: LearningTest; path: string; }
export interface LearningUnit { id: string; title: string; }
export interface LearningLevelEntry {
  id: LearningLevel;
  title: string;
  subtitle: string;
  status: 'available';
  units: LearningUnit[];
  grammar: GrammarTopic[];
  tests: ContentTestEntry[];
}
export interface LearningContentCatalog { schemaVersion: 1; levels: LearningLevelEntry[]; }
export interface GrammarDocument { title: string; markdown: string; }
