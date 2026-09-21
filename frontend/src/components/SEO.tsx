import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  /** Emit <meta name="robots" content="noindex"> — for 404 / error pages so Google
   *  does not record the SPA shell as a Soft 404. */
  noindex?: boolean;
}

const BASE_URL = 'https://www.archeticto.com';
const DEFAULT_TITLE = 'Architecto — Learn System Design, Mock Interviews & AI Architecture Generator';
const DEFAULT_DESCRIPTION =
  "The system-design skill that gets engineers promoted isn't memorized — it's designed. Master system design with 111 AI-tutored topics, run mock interviews for 24 roles, and generate real architecture diagrams. Learn distributed systems, microservices & databases. Free to start.";

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image = '/og-image.png?v=2',
  noindex = false,
}: SEOProps) {
  const fullTitle = title ? `${title} | Architecto` : DEFAULT_TITLE;
  const url = `${BASE_URL}${path}`;
  const imageUrl = image.startsWith('http') ? image : `${BASE_URL}${image}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex ? (
        <meta name="robots" content="noindex, follow" />
      ) : (
        <link rel="canonical" href={url} />
      )}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Architecto" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </Helmet>
  );
}
