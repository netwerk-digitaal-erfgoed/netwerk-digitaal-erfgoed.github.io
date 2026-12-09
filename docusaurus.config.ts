import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

export default async function createConfig(): Promise<Config> {
  // remark-deflist is ESM-only; load it via dynamic import inside the async config function.
  const remarkDeflist = (await import('remark-deflist')).default;

  // Docusaurus sets this per locale it builds; `docusaurus start` without
  // --locale sets it to the string 'undefined'.
  const currentLocaleVariable = process.env.DOCUSAURUS_CURRENT_LOCALE;
  const currentLocale =
    currentLocaleVariable && currentLocaleVariable !== 'undefined' ? currentLocaleVariable : 'en';

  const config: Config = {
  title: 'NDE',
  tagline: 'Make digital heritage accessible to all',
  favicon: 'img/favicon.png',

  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '192x192',
        href: '/img/favicon-192x192.png',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/img/apple-touch-icon.png',
      },
    },
  ],

  // Set the production url of your site here
  url: 'https://docs.nde.nl',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'netwerk-digitaal-erfgoed',
  projectName: 'netwerk-digitaal-erfgoed.github.io', // Usually your repo name.

  onBrokenLinks: 'throw',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  themes: ['@docusaurus/theme-mermaid', 'docusaurus-theme-search-typesense'],

  plugins: [
    [
      '@whitespace-se/docusaurus-plugin-matomo',
      {
        siteId: '4',
        matomoUrl: 'https://matomo.netwerkdigitaalerfgoed.nl',
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        createRedirects: (path: string) =>
          // Client-side redirects from the old 'data-layer-api' slugs to the
          // new 'integration-layer-api' slugs. GitHub Pages can't do server-side
          // rewrites - these run in the browser after the 404 shell loads.
          /^\/integration-layer-api(\/|$)/.test(path)
            ? path.replace('/integration-layer-api', '/data-layer-api')
            : null,
      },
    ],
  ],

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'nl'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          remarkPlugins: [remarkDeflist],
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/netwerk-digitaal-erfgoed/netwerk-digitaal-erfgoed.github.io/tree/main/',
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl: 'https://github.com/netwerk-digitaal-erfgoed/netwerk-digitaal-erfgoed.github.io/tree/main/',
          // Useful options to enforce blogging best practices
          blogSidebarTitle: 'All posts',
          blogSidebarCount: 'ALL',
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
          showLastUpdateTime: true,
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    typesense: {
      // One collection per locale, each stemmed in its own language; see the
      // crawler CronJob in the infrastructure repository.
      typesenseCollectionName: `nde-docs-${currentLocale}`,
      typesenseServerConfig: {
        // Override with TYPESENSE_* environment variables to test against a
        // local Typesense server (see README).
        nodes: [
          {
            host: process.env.TYPESENSE_HOST ?? 'search.docs.nde.nl',
            port: Number(process.env.TYPESENSE_PORT ?? 443),
            protocol: process.env.TYPESENSE_PROTOCOL ?? 'https',
          },
        ],
        // Search-only key: public by design. The crawler in the infrastructure
        // repository creates it on the server, so keep it in sync with
        // TYPESENSE_SEARCH_API_KEY there.
        apiKey: process.env.TYPESENSE_SEARCH_API_KEY ?? 'bdf9532fba18ec11022d4a592d4a3205',
      },
      contextualSearch: true,
      // The theme groups hits by URL, three per group. Paragraphs under the same
      // heading share a URL, so show one hit per page section instead.
      typesenseSearchParameters: {group_limit: 1},
    },
    // Social card shown in link previews (Open Graph / Twitter); NDE brand graphic, 1200×675
    image: 'img/social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Netwerk Digitaal Erfgoed',
      logo: {
        alt: 'Logo Netwerk Digitaal Erfgoed',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Docs',
        },
        {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://status.netwerkdigitaalerfgoed.nl',
          label: 'Status',
          position: 'right',
        },
        {
          href: 'https://github.com/netwerk-digitaal-erfgoed',
          label: 'GitHub',
          position: 'right',
        },
        {
          type: 'localeDropdown',
          position: 'right',
        }
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Services',
          items: [
            {
              label: 'Dataset Register',
              href: 'https://datasetregister.netwerkdigitaalerfgoed.nl/',
            },
            {
              label: 'Network of Terms',
              href: 'https://network-of-terms.netwerkdigitaalerfgoed.nl/',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Status',
              href: 'https://status.netwerkdigitaalerfgoed.nl/',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/netwerk-digitaal-erfgoed',
            },
          ],
        },
        {
          title: 'Contact',
          items: [
            {
              label: 'tech@netwerkdigitaalerfgoed.nl',
              href: 'mailto:tech@netwerkdigitaalerfgoed.nl',
            },
            {
              label: '@NetwerkDigitaalErfgoed@mastodon.nl',
              href: 'https://mastodon.nl/@NetwerkDigitaalErfgoed',
            },
          ],
        },
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['turtle', 'sparql'],
    },
  } satisfies Preset.ThemeConfig,
  };

  return config;
}
