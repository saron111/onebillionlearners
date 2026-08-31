import { BaseEntity } from './BaseEntity';

export interface LessonContent {
  type: 'text' | 'video' | 'quiz' | 'interactive';
  data: any;
}

export interface LessonProps {
  title: string;
  description: string;
  content: LessonContent[];
  packId: string;
  order: number;
  status: 'draft' | 'review' | 'published' | 'archived';
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
  /**
   * BCP-47-ish language tag for this lesson's content (e.g. 'en', 'am').
   * Optional and defaulted to 'en' for backward compatibility: existing
   * lessons persisted before this field existed have no `language` in
   * Firestore, and FirestoreLessonRepository.fromFirestore falls back to
   * 'en' for them (see that file). This is a minimal, honest foundation
   * for language-aware content — not a claim of full localization.
   */
  language?: string;
}

export class Lesson extends BaseEntity {
  title: string;
  description: string;
  content: LessonContent[];
  packId: string;
  order: number;
  status: 'draft' | 'review' | 'published' | 'archived';
  createdBy: string;
  language: string;

  constructor(id: string, props: LessonProps) {
    super(id, props.createdAt);
    this.title = props.title;
    this.description = props.description;
    this.content = props.content;
    this.packId = props.packId;
    this.order = props.order;
    this.status = props.status;
    this.createdBy = props.createdBy;
    this.language = props.language ?? 'en';
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  setLanguage(language: string): void {
    this.language = language;
    this.updatedAt = new Date();
  }

  updateContent(newContent: LessonContent[]): void {
    this.content = newContent;
    this.updatedAt = new Date();
  }

  changeStatus(newStatus: 'draft' | 'review' | 'published' | 'archived'): void {
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  reorder(newOrder: number): void {
    this.order = newOrder;
    this.updatedAt = new Date();
  }

  assignToPack(packId: string): void {
    this.packId = packId;
    this.updatedAt = new Date();
  }
}