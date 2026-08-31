import { BaseEntity } from './BaseEntity';

export interface ReviewProps {
  lessonId: string;
  reviewerId: string;
  status: 'pending' | 'approved' | 'rejected';
  feedback?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Review extends BaseEntity {
  lessonId: string;
  reviewerId: string;
  status: 'pending' | 'approved' | 'rejected';
  feedback?: string;

  constructor(id: string, props: ReviewProps) {
    super(id, props.createdAt);
    this.lessonId = props.lessonId;
    this.reviewerId = props.reviewerId;
    this.status = props.status;
    this.feedback = props.feedback;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  approve(): void {
    this.status = 'approved';
    this.updatedAt = new Date();
  }

  reject(feedback: string): void {
    this.status = 'rejected';
    this.feedback = feedback;
    this.updatedAt = new Date();
  }

  updateFeedback(feedback: string): void {
    this.feedback = feedback;
    this.updatedAt = new Date();
  }
}