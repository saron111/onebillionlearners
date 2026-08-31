import { BaseEntity } from './BaseEntity';

export interface ProgressProps {
  userId: string;
  lessonId: string;
  completed: boolean;
  score: number;
  completedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Progress extends BaseEntity {
  userId: string;
  lessonId: string;
  completed: boolean;
  score: number;
  completedAt: Date | null;

  constructor(id: string, props: ProgressProps) {
    super(id, props.createdAt);
    this.userId = props.userId;
    this.lessonId = props.lessonId;
    this.completed = props.completed;
    this.score = props.score;
    this.completedAt = props.completedAt || null;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  markComplete(score: number): void {
    this.completed = true;
    this.score = Math.min(100, Math.max(0, score));
    this.completedAt = new Date();
    this.updatedAt = new Date();
  }
}