---
slug: /integration-layer-api/rest/simple-search
sidebar_position: 7
---

# Simple search

## Introduction

A simple search lets a user find items in a collection with a keyword query and a sort order. It is meant for quick, straightforward searching. The results are limited to the items of that collection; a search does not look inside its subcollections.

A simple search is optional. An integration layer _MAY_ implement it, depending on its requirements. An integration layer that needs filters, such as date ranges, geolocation or facet values, can implement an [advanced search](advanced-search.md) instead.

A collection that supports a simple search advertises the `https://docs.nde.nl/integration-layer-api/rest/v0/simple-search` capability. It also exposes a [Sortables resource](queryables-sortables.md#sortables), which lists the properties that items may be sorted on.

## Endpoint: Simple search

A simple search is not a separate endpoint. It uses the endpoint that retrieves a collection or a page. For example, a simple search can be applied to a [curated collection](collections.md#endpoint-retrieve-a-collection) or to a [facet collection](facets.md#endpoint-retrieve-a-facet-collection).

### HTTP request

`GET /{version}/{collection-path}?q={q}&sortby={sortby}&limit={limit}&page={page}`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                               |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                    |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/3333`. |

### Query parameters

| Name     | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------- | ---------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `q`      | string     | 0 or 1      | A keyword query for filtering the items. `q` is a plain string and is not tied to a language. If `q` is empty, the integration layer _MUST_ treat it as unset and apply no keyword filter. The integration layer defines the minimum and maximum length of a non-empty query, which properties and languages it matches, and how it matches them. Matching may depend on the response language — the same `q` can select different items in different response languages. See [Items in different languages](resources.md#items).                                                      |
| `sortby` | string     | 0 or 1      | The sorting order of the items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. Example: `dateCreated,name`. |
| `limit`  | number     | 0 or 1      | The maximum number of items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value.                                                                                                                                                                                                                                                                                                                               |
| `page`   | string     | 0 or 1      | The page to retrieve. If the collection has a [`pageUriTemplate`](resources.md#collection), the value is a page number. Otherwise it is a cursor that the integration layer returned in a page URI. Required when retrieving a page. See [Pagination](resources.md#page-navigation-and-cursor-navigation).                                                                                                                                                                                                                                                                             |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. A presentation layer _SHOULD_ send the same `Accept-Language` header for all requests that retrieve the results of a search. Changing it can change the matching items and the page count. The header is optional: if it is not sent, the integration layer uses its default supported language as the response language. If it has no default language, it chooses one supported language deterministically. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response depends on the endpoint that the request addresses. A request to a collection returns a `Collection`. A request to a page returns a `Page`.

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects?q=rembrandt&sortby=dateCreated,name
Host: example.org
Accept-Language: en
```

This tells the integration layer that the presentation layer is searching for resources in the 'Heritage objects' collection that match the keyword 'rembrandt' and that matching resources must be ordered by date of creation, ascending, and then by name, ascending.

An example of the response of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name",
  "type": "CuratedCollection",
  "name": { "en": ["Heritage objects"] },
  "totalItems": 42,
  "pageUriTemplate": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name{&page}",
  "first": {
    "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=1",
    "type": "Page",
    "items": [
      {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/1234",
        "type": ["CreativeWork"],
        "name": { "en": ["The Night Watch"] }
        // Other properties...
      }
      // Other items...
    ],
    "next": {
      "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=2",
      "type": "Page"
    }
  },
  "last": {
    "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=3",
    "type": "Page"
  },
  "partOf": [
    {
      "id": "https://example.org/v1/collections",
      "type": "CuratedCollection",
      "name": { "en": ["Collections"] }
    }
  ],
  "capabilities": [
    "https://docs.nde.nl/integration-layer-api/rest/v0/simple-search"
  ],
  "links": [
    {
      "href": "https://example.org/v1/collections/objects/sortables",
      "rel": "http://www.opengis.net/def/rel/ogc/1.0/sortables"
    }
  ]
}
```

The response indicates that the simple search has 42 results, that the collection includes its first page in `first`, and that the next page is page 2.

An example request from a presentation layer for a page in the same search:

```http
GET /v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=2
Host: example.org
Accept-Language: en
```

This tells the integration layer that the presentation layer is requesting page 2.

An example of the response of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=2",
  "type": "Page",
  "items": [
    {
      "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
      "id": "https://example.org/v1/entities/5678",
      "type": ["CreativeWork"],
      "name": { "en": ["The Milkmaid"] }
      // Other properties...
    }
    // Other items...
  ],
  "prev": {
    "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=1",
    "type": "Page"
  },
  "next": {
    "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=3",
    "type": "Page"
  },
  "partOf": {
    "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name",
    "type": "CuratedCollection",
    "name": { "en": ["Heritage objects"] },
    "totalItems": 42,
    "pageUriTemplate": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name{&page}",
    "first": {
      "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=1",
      "type": "Page"
    },
    "last": {
      "id": "https://example.org/v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=3",
      "type": "Page"
    }
  }
}
```

The response indicates that this is page 2 of the simple search, with a previous page and a next page. Its `partOf` is the filtered collection.

## Anatomy of a simple search

A simple search works in a few steps. A presentation layer first discovers which properties the collection may be sorted on, then uses those properties in the search request, and follows page URIs to retrieve further results.

The steps below use a collection that is divided into pages as an example. If the integration layer returns the full collection instead, some steps differ: there are no page URIs to follow.

1. **Discover the capabilities.** The collection advertises the `https://docs.nde.nl/integration-layer-api/rest/v0/simple-search` capability. Its response also contains a link with the Sortables relation type in its `links` property, which points to the collection's [Sortables resource](queryables-sortables.md#sortables).
2. **Retrieve the Sortables.** The presentation layer requests the Sortables resource to learn which properties the items may be sorted on. It builds every `sortby` parameter value from the property names that the Sortables resource declares.
3. **Send the search request.** The presentation layer sends a `GET` request to the collection with `q` and, if it wants a specific order, `sortby`. It may also set `limit`. The integration layer returns the matching `Collection`. If the collection is divided into pages, the first results are in `first`; otherwise they are in `items`. Every URI in the response that refers to the search keeps the same `q`, `sortby` and `limit` parameters.
4. **Retrieve further results.** If the collection is divided into pages, a presentation layer follows a page URI from the response, such as `first.next.id`, or expands `pageUriTemplate` with a page number. It sends the same `q`, `sortby` and `limit` values, so the pages keep the same order.
5. **Start another search.** A new search is a new `GET` request to the collection, which may use another `q`, another `sortby` built from the Sortables resource or another `limit`.

Steps 1 and 2 are discovery, not part of the search itself. Their results change only when the collection changes. A presentation layer can retrieve them once, cache them and reuse them for later searches; the [caching](rules.md#caching) headers of the responses determine for how long.

The following sequence diagram shows the requests for this paginated example:

```mermaid
sequenceDiagram
    participant PL as Presentation layer
    participant IL as Integration layer

    Note over PL,IL: 1. Discover the capabilities
    PL->>IL: GET /v1/collections/objects
    IL-->>PL: Collection with the `simple-search` capability and a Sortables link

    Note over PL,IL: 2. Retrieve the Sortables
    PL->>IL: GET /v1/collections/objects/sortables
    IL-->>PL: JSON Schema with the sortable properties

    Note over PL,IL: 3. Send the search request
    PL->>IL: GET /v1/collections/objects?q=rembrandt&sortby=dateCreated,name
    IL-->>PL: Collection with matching items, including the first page

    Note over PL,IL: 4. Retrieve further results
    PL->>IL: GET /v1/collections/objects?q=rembrandt&sortby=dateCreated,name&page=2
    IL-->>PL: Page 2 of the same results
```
