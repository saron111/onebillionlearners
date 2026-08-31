import { BaseEntity } from './BaseEntity';

export interface PackProps {
  name: string;
  description: string;
  curriculumId: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Pack extends BaseEntity {
  name: string;
  description: string;
  curriculumId: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdBy: string;

  constructor(id: string, props: PackProps) {
    super(id, props.createdAt);
    this.name = props.name;
    this.description = props.description;
    this.curriculumId = props.curriculumId;
    this.order = props.order;
    this.status = props.status;
    this.createdBy = props.createdBy;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  updateDetails(name: string, description: string): void {
    this.name = name;
    this.description = description;
    this.updatedAt = new Date();
  }

  changeStatus(newStatus: 'draft' | 'published' | 'archived'): void {
    this.status = newStatus;
    this.updatedAt = new Date();
  }
}