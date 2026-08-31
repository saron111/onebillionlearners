import { BaseEntity } from './BaseEntity';

export interface CurriculumProps {
  name: string;
  description?: string;
  schoolId: string;
  status: 'draft' | 'published' | 'archived';
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Curriculum extends BaseEntity {
  name: string;
  description?: string;
  schoolId: string;
  status: 'draft' | 'published' | 'archived';
  createdBy: string;

  constructor(id: string, props: CurriculumProps) {
    super(id, props.createdAt);
    this.name = props.name;
    this.description = props.description;
    this.schoolId = props.schoolId;
    this.status = props.status;
    this.createdBy = props.createdBy;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  updateDetails(name: string, description?: string): void {
    this.name = name;
    this.description = description;
    this.updatedAt = new Date();
  }

  changeStatus(status: 'draft' | 'published' | 'archived'): void {
    this.status = status;
    this.updatedAt = new Date();
  }
}