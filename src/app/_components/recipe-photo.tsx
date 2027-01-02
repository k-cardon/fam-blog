"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src?: string;
  sizes: string;
  // Sets the shape.
  className: string;
  alt?: string;
  priority?: boolean;
};

// Shows nothing at all when there is no photo, or when it can't be loaded.
export function RecipePhoto({ src, sizes, className, alt = "", priority }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) return null;

  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onError={() => setFailed(true)}
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
