import { contentfulClient } from '../lib/contentful';
import type { WishlistItemData } from './_wishlist-item-data';
import type { Entry, EntrySkeletonType, EntryFieldTypes } from 'contentful';

type ContentfulWishlistItem = EntrySkeletonType<
	{
		title: EntryFieldTypes.Symbol;
		url?: EntryFieldTypes.Symbol;
		price?: EntryFieldTypes.Symbol;
		image?: EntryFieldTypes.AssetLink;
		variants?: EntryFieldTypes.Object;
	},
	'wishlistItem'
>;

type ContentfulWishlistPage = EntrySkeletonType<
	{
		title: EntryFieldTypes.Symbol;
		visible?: EntryFieldTypes.Boolean;
		order?: EntryFieldTypes.Integer;
		wishlistItems?: EntryFieldTypes.Array<
			EntryFieldTypes.EntryLink<ContentfulWishlistItem>
		>;
	},
	'wishlistPage'
>;

interface WishlistData {
	title: string;
	wishlistItems: WishlistItemData[];
}

export async function getWishlists(): Promise<WishlistData[]> {
	const response = await contentfulClient.getEntries<ContentfulWishlistPage>({
		content_type: 'wishlistPage',
		include: 5,
	});

	return response.items
		.filter((wishlist) => wishlist.fields.visible)
		.toSorted((a, b) => (a.fields.order ?? 0) - (b.fields.order ?? 0))
		.map((wishlist) => {
			return {
				title: wishlist.fields.title,
				wishlistItems: (wishlist.fields.wishlistItems ?? [])
					.filter(
						(
							item,
						): item is Entry<
							ContentfulWishlistItem,
							'WITHOUT_UNRESOLVABLE_LINKS',
							string
						> => item != null,
					)
					.map((item) => {
						const image = item.fields.image;
						return {
							title: item.fields.title,
							href: item.fields.url,
							price: item.fields.price,
							image:
								image?.fields.file?.details &&
								'image' in image.fields.file.details
									? {
											src: `https:${image.fields.file.url}?fit=fill&w=240&h=320&fm=avif&q=100`,
											width: image.fields.file.details.image!.width,
											height: image.fields.file.details.image!.height,
											format: 'avif',
											description: image.fields.description,
									  }
									: undefined,
							variants: (Array.isArray(item.fields.variants)
								? item.fields.variants
								: []
							).filter(
								(
									variant,
								): variant is [variantTitle: string, variantValue: string] =>
									Array.isArray(variant) &&
									variant.length === 2 &&
									typeof variant[0] === 'string' &&
									typeof variant[1] === 'string',
							),
						};
					}),
			};
		});
}

export async function getWishlistItems(): Promise<WishlistItemData[]> {
	const response = await contentfulClient.getEntries<ContentfulWishlistPage>({
		content_type: 'wishlistPage',
		include: 5,
	});

	return (response.items[0].fields.wishlistItems ?? [])
		.filter(Boolean)
		.map((item) => {
			if (!item) {
				throw new Error('Item is undefined somehow, but this is impossible');
			}

			const image = item.fields.image;
			return {
				title: item.fields.title,
				href: item.fields.url,
				price: item.fields.price,
				image:
					image?.fields.file?.details && 'image' in image.fields.file.details
						? {
								src: `https:${image.fields.file.url}?fit=fill&w=240&h=320&fm=avif&q=100`,
								width: image.fields.file.details.image!.width,
								height: image.fields.file.details.image!.height,
								format: 'avif',
								description: image.fields.description,
						  }
						: undefined,
				variants: (Array.isArray(item.fields.variants)
					? item.fields.variants
					: []
				).filter(
					(variant): variant is [variantTitle: string, variantValue: string] =>
						Array.isArray(variant) &&
						variant.length === 2 &&
						typeof variant[0] === 'string' &&
						typeof variant[1] === 'string',
				),
			};
		});
}
