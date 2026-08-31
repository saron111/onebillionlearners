import { BaseEntity } from './BaseEntity';

export interface VersionProps {
  lessonId: string;
  versionNumber: number;
  content: any; // snapshot of lesson content
  createdBy: string;
  comment?: string;
  createdAt?: Date;
}

export class Version extends BaseEntity {
  lessonId: string;
  versionNumber: number;
  content: any;
  createdBy: string;
  comment?: string;

  constructor(id: string, props: VersionProps) {
    super(id, props.createdAt);
    this.lessonId = props.lessonId;
    this.versionNumber = props.versionNumber;
    this.content = props.content;
    this.createdBy = props.createdBy;
    this.comment = props.comment;
  }
}