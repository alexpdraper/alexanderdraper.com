import * as contentful from 'contentful';

const preview = import.meta.env.DEV;

export const contentfulClient = contentful.createClient({
	space: import.meta.env.CONTENTFUL_SPACE_ID,
	environment: 'master',
	accessToken: preview
		? import.meta.env.CONTENTFUL_PREVIEW_TOKEN
		: import.meta.env.CONTENTFUL_DELIVERY_TOKEN,
	host: preview ? 'preview.contentful.com' : 'cdn.contentful.com',
}).withoutUnresolvableLinks;
