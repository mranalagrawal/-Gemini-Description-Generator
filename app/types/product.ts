export interface ProductInput {
  title: string;
  descriptionHtml: string;
  tags: string[];
  productType?: string;
  vendor?: string;
  metafields?: {
    namespace: string;
    key: string;
    value: string;
  }[];
}