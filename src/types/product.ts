export interface ProductImage {
  sourceUrl: string;
  altText: string;
}

export interface ProductCategory {
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  databaseId: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: ProductImage | null;
  productCategories: {
    nodes: ProductCategory[];
  };
}

export interface SimpleProduct extends Product {
  price: string;
  regularPrice: string;
  salePrice: string | null;
  stockStatus: 'IN_STOCK' | 'OUT_OF_STOCK' | 'ON_BACKORDER';
  stockQuantity: number | null;
}

export interface ProductsQueryResult {
  products: {
    nodes: SimpleProduct[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface SingleProductQueryResult {
  product: SimpleProduct | null;
}
