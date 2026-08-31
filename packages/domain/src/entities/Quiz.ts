import { BaseEntity } from './BaseEntity';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizProps {
  title: string;
  lessonId: string;
  questions: QuizQuestion[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class Quiz extends BaseEntity {
  title: string;
  lessonId: string;
  questions: QuizQuestion[];

  constructor(id: string, props: QuizProps) {
    super(id, props.createdAt);
    this.title = props.title;
    this.lessonId = props.lessonId;
    this.questions = props.questions;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  updateQuestions(questions: QuizQuestion[]): void {
    this.questions = questions;
    this.updatedAt = new Date();
  }
}