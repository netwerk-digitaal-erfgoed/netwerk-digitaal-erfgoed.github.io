# docs.nde.nl

This is the source code for https://docs.nde.nl. 

It’s built with the [Docusaurus](https://docusaurus.io) documentation tool.

To view the documentation locally:

```shell
npm run start
```

To view the Dutch documentation:

```shell
npm run start -- --locale nl
```

## Search

Search runs on [Typesense](https://typesense.org), at `search.docs.nde.nl` on the NDE cluster
([configuration](https://github.com/netwerk-digitaal-erfgoed/infrastructure/tree/master/k8s/docs)).
Browsers query it directly with the search-only key in `docusaurus.config.ts`.

Each language has its own collection, `nde-docs-en` and `nde-docs-nl`, so that each can use its own language’s stemmer:
a search for “werktuig” finds “werktuigen”.
A CronJob on the cluster crawls the live site into these collections every hour,
so new pages become searchable within an hour of a deploy.
It reads its selectors and stop URLs from [`typesense-scraper.json`](typesense-scraper.json) on `main`.
Only the search endpoint is public; the admin API stays inside the cluster.

Typesense only answers browsers on https://docs.nde.nl, so search doesn’t work on `npm run start`.
To try search locally, run Typesense in Docker, serve a build on port 80 (the crawler can’t handle URLs with a port),
and crawl it:

```shell
docker run -d --name docs-typesense -p 8108:8108 -e TYPESENSE_DATA_DIR=/tmp -e TYPESENSE_API_KEY=local-admin-key \
  -e TYPESENSE_ENABLE_CORS=true typesense/typesense:30.2
TYPESENSE_HOST=localhost TYPESENSE_PORT=8108 TYPESENSE_PROTOCOL=http npm run build
npm run serve -- --port 80 --host 0.0.0.0
TYPESENSE_API_KEY=local-admin-key TYPESENSE_SEARCH_API_KEY=bdf9532fba18ec11022d4a592d4a3205 \
  TYPESENSE_HOST=<your-ip-address> TYPESENSE_PORT=8108 TYPESENSE_PROTOCOL=http \
  scripts/index-search.sh http://host.docker.internal
```

Use your machine’s IP address rather than `localhost`, because the crawler runs in a container and must reach Typesense too.
