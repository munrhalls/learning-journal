// Shared content predicates. Pure functions over plain Section and Post objects.

// A post is an orphan when no section has its sectionId.
export function isOrphan(post, sections) {
  return !sections.some((section) => section.id === post.sectionId);
}

// A post is publishable when it is live and not an orphan.
export function isPublishable(post, sections) {
  return post.status === "live" && !isOrphan(post, sections);
}
