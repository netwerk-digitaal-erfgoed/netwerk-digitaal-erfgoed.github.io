#!/bin/sh
# Crawl the site into one Typesense collection per language (nde-docs-en,
# nde-docs-nl), so each collection can use its own language’s stemmer.
# For local testing; production crawls with the docs-typesense CronJob in the
# infrastructure repository, which does the same.
#
# Usage: scripts/index-search.sh <site-url>
# Requires TYPESENSE_API_KEY (admin), TYPESENSE_SEARCH_API_KEY (the public
# search-only key in docusaurus.config.ts), TYPESENSE_HOST, TYPESENSE_PORT and
# TYPESENSE_PROTOCOL in the environment.
set -eu

if [ $# -ne 1 ]; then
  echo "Usage: $0 <site-url>" >&2
  exit 1
fi
site_url=${1%/}
config_file=$(dirname "$0")/../typesense-scraper.json
typesense_url="$TYPESENSE_PROTOCOL://$TYPESENSE_HOST:$TYPESENSE_PORT"

# Typesense keeps API keys in its data directory, so create the search-only key
# the site uses if the server does not have it yet (409: it already exists).
status=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$typesense_url/keys" \
  -H "X-TYPESENSE-API-KEY: $TYPESENSE_API_KEY" \
  -H 'Content-Type: application/json' \
  -d "$(jq -n --arg value "$TYPESENSE_SEARCH_API_KEY" \
    '{description: "Search-only key for docs.nde.nl", actions: ["documents:search"], collections: ["nde-docs-.*"], value: $value}')")
case "$status" in
  201 | 409) ;;
  *) echo "Creating the search-only API key failed with HTTP $status" >&2; exit 1 ;;
esac

for locale in en nl; do
  if [ "$locale" = en ]; then
    start_url="$site_url/"
    extra_stop_urls='["^https?://[^/]+/nl(/|$)"]'
  else
    start_url="$site_url/$locale/"
    extra_stop_urls='[]'
  fi

  config=$(jq -c \
    --arg index_name "nde-docs-$locale" \
    --arg start_url "$start_url" \
    --arg locale "$locale" \
    --argjson extra_stop_urls "$extra_stop_urls" \
    '.index_name = $index_name
     | .start_urls = [$start_url]
     | .stop_urls += $extra_stop_urls
     | .custom_settings.field_definitions |= map(if .stem then .locale = $locale else . end)' \
    "$config_file")

  # --add-host makes host.docker.internal resolve on Linux too.
  docker run --rm --add-host=host.docker.internal:host-gateway \
    -e TYPESENSE_API_KEY -e TYPESENSE_HOST -e TYPESENSE_PORT -e TYPESENSE_PROTOCOL \
    -e CONFIG="$config" \
    typesense/docsearch-scraper:0.12.2
done
