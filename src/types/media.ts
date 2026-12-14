import type { ImageMetadata } from "astro";

export interface ImageSlide {
  src: ImageMetadata;
  alt: string;
  label?: string;
  description?: string;
}
