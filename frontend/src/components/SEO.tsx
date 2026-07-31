import { Helmet } from 'react-helmet-async'

interface SEOProps {
  title: string
  description: string
  /** Canonical URL pathname (e.g., '/berita/judul-berita') */
  path?: string
  /** OG image URL (full URL) */
  image?: string | null
  /** Article published time (ISO string) */
  publishedTime?: string
  /** Article author */
  author?: string
  /** No index */
  noIndex?: boolean
}

const SITE_NAME = 'Gereja DSCM Batu'
const SITE_URL = 'https://dscmbatu.org'
const DEFAULT_IMAGE = '/icons.svg'
const DEFAULT_DESC =
  'Website Resmi Gereja DSCM Batu. Tempat bersekutu, beribadah, dan bertumbuh bersama dalam iman, kasih, dan pelayanan kristiani di Kota Batu.'

export default function SEO({
  title,
  description,
  path = '',
  image,
  publishedTime,
  author,
  noIndex,
}: SEOProps) {
  const fullTitle = `${title} | ${SITE_NAME}`
  const url = `${SITE_URL}${path}`
  const ogImage = image || DEFAULT_IMAGE

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content={publishedTime ? 'article' : 'website'} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="id_ID" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Article metadata */}
      {publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {author && <meta property="article:author" content={author} />}

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(
          publishedTime
            ? {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: title,
                description,
                image: ogImage,
                author: { '@type': 'Person', name: author || SITE_NAME },
                datePublished: publishedTime,
                publisher: {
                  '@type': 'Organization',
                  name: SITE_NAME,
                  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icons.svg` },
                },
                mainEntityOfPage: { '@type': 'WebPage', '@id': url },
              }
            : {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: SITE_NAME,
                url: SITE_URL,
                description: DEFAULT_DESC,
                potentialAction: {
                  '@type': 'SearchAction',
                  target: {
                    '@type': 'EntryPoint',
                    urlTemplate: `${SITE_URL}/?q={search_term_string}`,
                  },
                  'query-input': 'required name=search_term_string',
                },
              },
        )}
      </script>
    </Helmet>
  )
}

/** Organization JSON-LD (for landing page) */
export function OrganizationSchema() {
  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Church',
          name: SITE_NAME,
          alternateName: 'Gereja DSCM Batu',
          url: SITE_URL,
          description: DEFAULT_DESC,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Kota Batu',
            addressRegion: 'Jawa Timur',
            addressCountry: 'ID',
          },
          foundingDate: '2020',
        })}
      </script>
    </Helmet>
  )
}
