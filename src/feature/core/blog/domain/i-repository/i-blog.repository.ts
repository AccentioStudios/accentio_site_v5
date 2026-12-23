import type { Post } from "../entity/post.entity";

/**
 * Contract for reading the blog.
 * Implemented in the data layer; the domain depends only on this interface.
 */
export interface IBlogRepository {
  /** Every published article, newest first. Throws when the blog has none to give. */
  getPosts(): Promise<Post[]>;
}
