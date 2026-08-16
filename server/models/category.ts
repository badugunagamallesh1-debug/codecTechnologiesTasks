export interface AttributeDefinition {
  name: string;
  key: string;
  type: 'string' | 'number' | 'select' | 'multiselect' | 'boolean';
  options?: string[];
  unit?: string;
  required?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  icon?: string;
  image?: string;
  attributeDefinitions: AttributeDefinition[];
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
  level: number;
  path: string[];
}
