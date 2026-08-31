import { BaseEntity } from './BaseEntity';

export interface SchoolProps {
  name: string;
  organizationId: string;
  address?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class School extends BaseEntity {
  name: string;
  organizationId: string;
  address?: string;

  constructor(id: string, props: SchoolProps) {
    super(id, props.createdAt);
    this.name = props.name;
    this.organizationId = props.organizationId;
    this.address = props.address;
    if (props.updatedAt) this.updatedAt = props.updatedAt;
  }

  updateDetails(name: string, address?: string): void {
    this.name = name;
    this.address = address;
    this.updatedAt = new Date();
  }
}