import Image from "next/image"

import { Link } from "@/components/landing/link"
import { photo, type PhotoId } from "@/lib/media"
import { cn } from "@/lib/utils"

/** A stock photo filling a positioned parent. Decorative: the words beside it carry the meaning. */
export function Photo({
  id,
  className,
  ...props
}: { id: PhotoId; sizes: string } & Omit<React.ComponentProps<typeof Image>, "id" | "src" | "alt" | "fill">) {
  const { src, position } = photo(id)
  return <Image src={src} alt="" fill className={cn("object-cover", className)} style={{ objectPosition: position }} {...props} />
}

export function StockNote({ text = "Stock photo, not AI output." }: { text?: string }) {
  return (
    <p className="text-xs/5 text-muted-foreground">
      {text}{" "}
      <Link href="/credits" className="rounded-sm underline underline-offset-4 hover:text-foreground">
        Credits
      </Link>
    </p>
  )
}
