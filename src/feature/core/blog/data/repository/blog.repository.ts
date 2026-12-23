import type { IBlogRepository } from "../../domain/i-repository/i-blog.repository";
import type { Post } from "../../domain/entity/post.entity";
import type { BlogRssDataSource } from "../datasource/blog.rss";
import { toPosts } from "../mapper/post.mapper";

/** Blog repository — implements the domain contract on top of the RSS feed. */
export class BlogRepository implements IBlogRepository {
  constructor(private readonly dataSource: BlogRssDataSource) {}

  async getPosts(): Promise<Post[]> {
    const posts = toPosts(await this.dataSource.getFeed());
    if (posts.length === 0) throw new Error("The blog feed has no articles");
    return posts;
  }
}
