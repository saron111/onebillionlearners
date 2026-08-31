import { BaseEntity } from './BaseEntity';

export interface BookmarkProps {
  userId: string;
  lessonId: string;
  createdAt?: Date;
}

export class Bookmark extends BaseEntity {
  userId: string;
  lessonId: string;

  constructor(id: string, props: BookmarkProps) {
    super(id, props.createdAt);
    this.userId = props.userId;
    this.lessonId = props.lessonId;
  }
}