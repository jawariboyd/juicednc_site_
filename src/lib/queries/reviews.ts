/**
 * GraphQL mutation for submitting a WooCommerce product review.
 * Uses the WPGraphQL writeReview mutation which maps to WP's comment system
 * with a star rating meta. Reviews may require moderation in WP settings.
 */
import { gql } from "@apollo/client";

export const WRITE_REVIEW = gql`
  mutation WriteReview(
    $commentOn: Int!
    $content: String!
    $author: String!
    $authorEmail: String!
    $rating: Int!
  ) {
    writeReview(
      input: {
        commentOn: $commentOn
        content: $content
        author: $author
        authorEmail: $authorEmail
        rating: $rating
      }
    ) {
      rating
      review {
        id
        content
        date
        status
      }
    }
  }
`;
