export interface HerbImage {
  sourceUrl: string;
  altText: string;
}

export interface HerbCategory {
  name: string;
  slug: string;
}

export interface HerbFields {
  latinName: string | null;
  benefits: string | null;
  usageNotes: string | null;
  cautions: string | null;
  preparationMethods: string[] | null;
  origin: string | null;
  relatedProducts: {
    nodes: Array<{
      name: string;
      slug: string;
    }>;
  } | null;
}

export interface Herb {
  id: string;
  databaseId: number;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  featuredImage: {
    node: HerbImage;
  } | null;
  herbCategories: {
    nodes: HerbCategory[];
  };
  herbFields: HerbFields | null;
}

export interface HerbsQueryResult {
  herbs: {
    nodes: Herb[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface SingleHerbQueryResult {
  herb: Herb | null;
}
