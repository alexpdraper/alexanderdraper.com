import type { ImageMetadata } from 'astro';

export interface WishlistItemData {
	title: string;
	href?: string;
	price?: string | number;
	image?: ImageMetadata & { description?: string };
	variants?: [variantTitle: string, variantValue: string][];
}
