import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}

const BASE_URL = 'https://architecto.dev';
const DEFAULT_TITLE = 'Architecto — AI-Powered System Design Assistant';
const DEFAULT_DESCRIPTION =
  'Design production-ready system architectures with AI. Get architecture diagrams, database designs, API contracts, scaling strategies, and cost estimates in minutes.';

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image = '/og-image.png',
}: SEOProps) {
  const fullTitle = title ? `${title} | Architecto` : DEFAULT_TITLE;
  const url = `${BASE_URL}${path}`;
  const imageUrl = image.startsWith('http') ? image : `${BASE_URL}${image}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />

      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={imageUrl} />
    </Helmet>
  );
}
