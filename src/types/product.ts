export interface ProductImage {
  sourceUrl: string;
  altText: string;
}

export interface GalleryImage extends ProductImage {
  id: string;
}

export interface ProductCategory {
  name: string;
  slug: string;
}

export interface ProductReviewEdge {
  rating: number;
  node: {
    id: string;
    date: string;
    content: string;
    author: {
      node: {
        name: string;
      };
    };
  };
}

export interface ProductIngredientHerb {
  id: string;
  title: string;
  slug: string;
  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string;
    };
  } | null;
}

export interface ProductDetailsACF {
  howToUse: string | null;
  benefits: string | null;
  ingredients: {
    nodes: ProductIngredientHerb[];
  } | null;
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
  averageRating?: number;
  reviewCount?: number;
  galleryImages?: {
    nodes: GalleryImage[];
  };
  upsell?: {
    nodes: SimpleProduct[];
  };
  related?: {
    nodes: SimpleProduct[];
  };
  reviews?: {
    edges: ProductReviewEdge[];
  };
  productDetails?: ProductDetailsACF | null;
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

/** ACF "Collection Display" field group attached to product_cat taxonomy. */
export interface CollectionDisplayFields {
  tagline: string | null;
  showOnHomepage: boolean | null;
  homepageOrder: number | null;
  collectionImage: {
    node: ProductImage;
  } | null;
}

export interface HomepageCollectionCategory {
  name: string;
  slug: string;
  collectionDisplay: CollectionDisplayFields | null;
}

export interface HomepageCollectionsQueryResult {
  productCategories: {
    nodes: HomepageCollectionCategory[];
  };
}
