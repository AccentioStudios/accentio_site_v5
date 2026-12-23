/** An article of the Accentio blog. */
export interface Post {
  title: string;
  href: string;
  author: string;
  topic: string;
  /** Cover image URL. Empty when the article has no cover. */
  photo: string;
}
