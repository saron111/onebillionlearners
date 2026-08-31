import { BaseEntity } from './BaseEntity';

export interface OrganizationProps {
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Organization extends BaseEntity {
  name: string;
  description?: string;

  constructor(id: string, props: OrganizationProps) {
    super(id, props.createdAt);
    this.name = props.name;
    this.description = props.description;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  updateDetails(name: string, description?: string): void {
    this.name = name;
    this.description = description;
    this.updatedAt = new Date();
  }
}