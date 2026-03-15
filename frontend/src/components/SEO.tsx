import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}

const BASE_URL = 'https://www.archeticto.com';
const DEFAULT_TITLE = 'Architecto — Learn System Design, Mock Interviews & AI Architecture Generator';
const DEFAULT_DESCRIPTION =
  'Master system design with 121 AI-powered learning categories, mock interviews for 30+ roles, and instant architecture diagram generation. Learn distributed systems, microservices, databases, and ace your system design interview.';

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
