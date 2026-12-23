import { BlogRepository } from "@/feature/core/blog/data/repository/blog.repository";
import { BlogRssDataSource } from "@/feature/core/blog/data/datasource/blog.rss";

/** Manual DI factory. There is no usecase layer: the controller only reads articles. */
export function makeBlogRepository(): BlogRepository {
  return new BlogRepository(new BlogRssDataSource());
}
