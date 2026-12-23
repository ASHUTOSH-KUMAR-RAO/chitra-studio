import NextLink from "next/link"

/**
 * A link on the landing page. It loads its page when followed, not as it
 * scrolls into view: a reader passing by should not download the whole app.
 */
export function Link(props: React.ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />
}
