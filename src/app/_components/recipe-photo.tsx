"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src?: string;
  author: string;
  sizes: string;
  alt?: string;
  priority?: boolean;
};

// Fills its parent, which sets the shape. Recipes without a photo get a recipe card instead.
export function RecipePhoto({ src, author, sizes, alt = "", priority }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="ruled absolute inset-0 flex flex-col items-center justify-center border-t-8 border-lemon p-2 text-center">
        <span className="bg-white px-2 text-sm text-ink-soft">From the kitchen of</span>
        <span className="line-clamp-2 bg-white px-2 font-display text-lg leading-tight text-leaf md:text-2xl">{author}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}
