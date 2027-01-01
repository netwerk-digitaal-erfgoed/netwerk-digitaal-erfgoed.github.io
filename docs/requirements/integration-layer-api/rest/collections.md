---
slug: /integration-layer-api/rest/collections
sidebar_position: 6
---

# Curated collections

## Introduction

A curated collection is a grouping of [entities](entities.md). It is the main way for a presentation layer to browse and filter the entities of an integration layer. An integration layer can include any entity of any type in a curated collection, and can create any number of curated collections, which can contain each other in any way, depending on the requirements of presentation layers. A curated collection can be a part of any number of other curated collections. An entity can be a part of any number of collections, and of no collection at all. A collection is a selection, not a type.

For example: an integration layer may have a collection for all entities of type 'Heritage object'. The integration layer may also have a 'Masterpieces' collection with its finest art-related entities, and a 'Paintings from the 17th century' collection; 'The Night Watch' can be a part of both. The integration layer may also have a 'Great for kids' collection with entities that are interesting for children. The integration layer decides how the entities are selected and put into a collection: entities may be hand-picked, derived by a query, or assembled by aggregating other collections.

An integration layer may add extra functionality to a curated collection. For example: users of a presentation layer may want to find entities in the 'Masterpieces' collection using faceted search or users may want to get suggestions to find entities in the 'Great for kids' collection using autocompletion. This specification defines four optional functionalities: [simple search](simple-search.md), [advanced search](advanced-search.md), [facets](facets.md) and [suggestions](suggestions.md).

## Data model

| Name               | Description                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Collection         | An ordered list of resources. See [Collection](resources.md#collection).                                                                                               |
| Curated Collection | An ordered list of entities or further curated collections. It may consist of pages, containing sublists of the items in the collection. Specialisation of Collection. |
| Page               | An ordered sublist of the items in a curated collection. See [Page](resources.md#page).                                                                                |
| Entity             | An identifiable 'thing' relevant to heritage. See [Entities](entities.md).                                                                                             |
| Resource           | A 'thing' of a certain type. See [Resources](resources.md).                                                                                                            |

The following class diagram visualises the data model:

```mermaid
---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram

class Resource["Resource"] {
  <<abstract>>
  id
  type
  name
}

class Collection["Collection"] {
  total items
  total estimated items
}

class CuratedCollection["Curated Collection"]

class Page

class Entity {
  <<abstract>>
}

Resource <|-- Collection
Resource <|-- Page
Resource <|-- Entity
Collection <|-- CuratedCollection
CuratedCollection *-- CuratedCollection : items
CuratedCollection --> CuratedCollection : part of
CuratedCollection --> Page : first, last
CuratedCollection *-- Entity : items
CuratedCollection --> Collection : facets, suggestions
Page --> CuratedCollection : part of
Page --> Page : previous, next
Page *-- CuratedCollection : items
Page *-- Entity : items
```

## Endpoint: Retrieve the root collection

The endpoint retrieves the root collection: the curated collection that is not a part of another collection. Its items are curated collections, entities, or a mixture of both. The integration layer _MUST_ implement this endpoint, even if the root collection is the only collection it offers: an integration layer that does not nest its collections offers its entities as the items of the root collection.

The root collection is the entry point into the API: it allows a presentation layer to identify the collections and entities the integration layer offers, and their endpoint URIs. An integration layer exposes its root at URI `/{version}/collections`, so that a presentation layer knows where to start. It's up to the integration layer to decide which collections it offers and how they are connected.

### HTTP request

`GET /{version}/collections`

### Path parameters

| Name      | Value type | Cardinality | Description                            |
| --------- | ---------- | ----------- | -------------------------------------- |
| `version` | string     | 1           | The version of the API. Example: `v1`. |

### Query parameters

None.

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                  | Value type                | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------- | ------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`            | string                    | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                                                                                                                                                |
| `id`                  | string                    | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `type`                | string                    | 1           | The type of the collection. It _MUST_ be `CuratedCollection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                          |
| `name`                | Language map              | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `totalItems`          | number                    | 0 or 1      | The exact total number of items in the collection, being its further collections, its entities, or both. Not set if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                                                                                                                                                                                                                                             |
| `estimatedTotalItems` | number                    | 0 or 1      | An estimate of the total number of items in the collection. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `totalItems`.                                                                                                                                                                                                                                                                          |
| `items`               | array                     | 0 or 1      | A list of the items in the collection. Not set if the collection is divided into [pages](#endpoint-retrieve-a-page-in-a-collection); the items of the first page are in `first`.                                                                                                                                                                                                                                                                           |
| `items[*]`            | CuratedCollection, Entity | 1           | A `CuratedCollection` or a specialisation, or a specialisation of `Entity`.                                                                                                                                                                                                                                                                                                                                                                                |
| `pageUriTemplate`     | string                    | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the collection is divided into pages that can be addressed by number. See [Pagination](resources.md#pagination).                                                                                                                                                                                               |
| `first`               | Page                      | 0 or 1      | The first page in the collection, including its items and references to other pages. It has the properties of a [Page](#endpoint-retrieve-a-page-in-a-collection), except `partOf`. Not set if the collection is empty or if it is not divided into pages.                                                                                                                                                                                                 |
| `first.id`            | string                    | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `first.type`          | string                    | 1           | The type of the first page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `first.name`          | Language map              | 0 or 1      | The name of the first page, if the integration layer provides one.                                                                                                                                                                                                                                                                                                                                                                                         |
| `first.items`         | array                     | 1           | The items of the first page. A first page always has at least one item.                                                                                                                                                                                                                                                                                                                                                                                    |
| `first.items[*]`      | CuratedCollection, Entity | 1           | A `CuratedCollection` or a specialisation, or a specialisation of `Entity`.                                                                                                                                                                                                                                                                                                                                                                                |
| `first.next`          | Page                      | 0 or 1      | The page after the first page. Not set if there is no next page.                                                                                                                                                                                                                                                                                                                                                                                           |
| `first.next.id`       | string                    | 1           | The identifier of the next page.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `first.next.type`     | string                    | 1           | The type of the next page. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                        |
| `last`                | Page                      | 0 or 1      | The last page in the collection. Not set if the collection is empty, if the last page is the same as the first page, if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)), or if the collection is not divided into [pages](resources.md#page).                                                                                                                                           |
| `last.id`             | string                    | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `last.type`           | string                    | 1           | The type of the last page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                      |
| `capabilities`        | array                     | 0 or 1      | The URIs of the capabilities the integration layer implements for this collection. It _MUST_ be omitted if the collection supports no capabilities. See [Capability discovery](resources.md#capability-discovery).                                                                                                                                                                                                                                         |
| `facets`              | Collection                | 0 or 1      | The list of this collection's [facet collections](facets.md). It _MUST_ be omitted if the collection has no facet collections.                                                                                                                                                                                                                                                                                                                             |
| `facets.id`           | string                    | 1           | The identifier of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `facets.type`         | string                    | 1           | The type of the list. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                       |
| `facets.name`         | Language map              | 1           | The name of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `suggestions`         | Collection                | 0 or 1      | The list of this collection's [suggestion collections](suggestions.md). It _MUST_ be omitted if the collection has no suggestion collections.                                                                                                                                                                                                                                                                                                              |
| `suggestions.id`      | string                    | 1           | The identifier of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `suggestions.type`    | string                    | 1           | The type of the list. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                       |
| `suggestions.name`    | Language map              | 1           | The name of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `links`               | array                     | 0 or 1      | Links to related resources that are not part of the data model. The integration layer _MUST_ include a link to the [Queryables](queryables-sortables.md#queryables) resource if the collection supports filtering its items by properties, and to the [Sortables](queryables-sortables.md#sortables) resource if the collection supports sorting its items by properties. It _MUST_ omit `links` if it includes no links. See [Links](resources.md#links). |
| `links[*]`            | object                    | 1           | A link object.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `links[*].href`       | string                    | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `links[*].rel`        | string                    | 1           | The URI of the link relation type. For a link to a Queryables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/queryables`. For a link to a Sortables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/sortables`.                                                                                                                                                                                               |
| `links[*].type`       | string                    | 0 or 1      | The media type of the linked resource. If it is set for a link to a Queryables or Sortables resource, its value _MUST_ be `application/schema+json`.                                                                                                                                                                                                                                                                                                       |
| `links[*].title`      | string                    | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it.                                                                                                                                                                                                                                                                                         |

Note: the response body carries no `partOf` property — the root collection is not a part of another collection.

### Example

An example of the response body of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections",
  "type": "CuratedCollection",
  "name": { "en": ["Collections"] },
  "totalItems": 3,
  "items": [
    {
      "id": "https://example.org/v1/collections/objects",
      "type": "CuratedCollection",
      "name": { "en": ["Heritage objects"] }
    },
    {
      "id": "https://example.org/v1/collections/masterpieces",
      "type": "CuratedCollection",
      "name": { "en": ["Masterpieces"] }
    },
    {
      "id": "https://example.org/v1/collections/persons",
      "type": "CuratedCollection",
      "name": { "en": ["Persons"] }
    }
  ]
}
```

The response indicates that the integration layer has three collections that are a part of the root collection.

## Endpoint: Retrieve a collection

The endpoint retrieves a curated collection. The integration layer _MAY_ implement this endpoint for the collections it chooses to expose.

### HTTP request

`GET /{version}/collections/{collection}`

### Path parameters

| Name         | Value type | Cardinality | Description                                                               |
| ------------ | ---------- | ----------- | ------------------------------------------------------------------------- |
| `version`    | string     | 1           | The version of the API. Example: `v1`.                                    |
| `collection` | string     | 1           | The path identifier of the collection. Example: `masterpieces` or `2222`. |

### Query parameters

| Name     | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `q`      | string     | 0 or 1      | A keyword query for filtering the items. `q` is a plain string and is not tied to a language. If `q` is empty, the integration layer _MUST_ treat it as unset and apply no keyword filter. The integration layer defines the minimum and maximum length of a non-empty query, which properties and languages it matches, and how it matches them. Matching may depend on the response language — the same `q` can select different items in different response languages. See [Items in different languages](resources.md#items). Mutually exclusive with `search`.                         |
| `limit`  | number     | 0 or 1      | The maximum number of items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value. Mutually exclusive with `search`.                                                                                                                                                                                                                                                                                                  |
| `sortby` | string     | 0 or 1      | The sorting order of the items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. Mutually exclusive with `search`. |
| `search` | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search). Mutually exclusive with `q`, `limit` and `sortby`.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                  | Value type                | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------- | ------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`            | string                    | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                                                                                                                                                |
| `id`                  | string                    | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `type`                | string                    | 1           | The type of the collection. It _MUST_ be `CuratedCollection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                          |
| `name`                | Language map              | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `totalItems`          | number                    | 0 or 1      | The exact total number of items in the collection, being its further collections, its entities, or both. Not set if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                                                                                                                                                                                                                                             |
| `estimatedTotalItems` | number                    | 0 or 1      | An estimate of the total number of items in the collection. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `totalItems`.                                                                                                                                                                                                                                                                          |
| `items`               | array                     | 0 or 1      | A list of the items in the collection. Not set if the collection is divided into [pages](#endpoint-retrieve-a-page-in-a-collection); the items of the first page are in `first`.                                                                                                                                                                                                                                                                           |
| `items[*]`            | CuratedCollection, Entity | 1           | A `CuratedCollection` or a specialisation, or a specialisation of `Entity`.                                                                                                                                                                                                                                                                                                                                                                                |
| `pageUriTemplate`     | string                    | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the collection is divided into pages that can be addressed by number. See [Pagination](resources.md#pagination).                                                                                                                                                                                               |
| `first`               | Page                      | 0 or 1      | The first page in the collection, including its items and references to other pages. It has the properties of a [Page](#endpoint-retrieve-a-page-in-a-collection), except `partOf`. Not set if the collection is empty or if it is not divided into pages.                                                                                                                                                                                                 |
| `first.id`            | string                    | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `first.type`          | string                    | 1           | The type of the first page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `first.name`          | Language map              | 0 or 1      | The name of the first page, if the integration layer provides one.                                                                                                                                                                                                                                                                                                                                                                                         |
| `first.items`         | array                     | 1           | The items of the first page. A first page always has at least one item.                                                                                                                                                                                                                                                                                                                                                                                    |
| `first.items[*]`      | CuratedCollection, Entity | 1           | A `CuratedCollection` or a specialisation, or a specialisation of `Entity`.                                                                                                                                                                                                                                                                                                                                                                                |
| `first.next`          | Page                      | 0 or 1      | The page after the first page. Not set if there is no next page.                                                                                                                                                                                                                                                                                                                                                                                           |
| `first.next.id`       | string                    | 1           | The identifier of the next page.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `first.next.type`     | string                    | 1           | The type of the next page. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                        |
| `last`                | Page                      | 0 or 1      | The last page in the collection. Not set if the collection is empty, if the last page is the same as the first page, if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)), or if the collection is not divided into [pages](resources.md#page).                                                                                                                                           |
| `last.id`             | string                    | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `last.type`           | string                    | 1           | The type of the last page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                      |
| `partOf`              | array                     | 0 or 1      | The collections of which this collection is a part. Not set if this collection is the [root collection](#endpoint-retrieve-the-root-collection).                                                                                                                                                                                                                                                                                                           |
| `partOf[*]`           | CuratedCollection         | 1           | A collection of which this collection is a part.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `partOf[*].id`        | string                    | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `partOf[*].type`      | string                    | 1           | The type of the collection. It _MUST_ be `CuratedCollection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                          |
| `partOf[*].name`      | Language map              | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `capabilities`        | array                     | 0 or 1      | The URIs of the capabilities the integration layer implements for this collection. It _MUST_ be omitted if the collection supports no capabilities. See [Capability discovery](resources.md#capability-discovery).                                                                                                                                                                                                                                         |
| `facets`              | Collection                | 0 or 1      | The list of this collection's [facet collections](facets.md). It _MUST_ be omitted if the collection has no facet collections.                                                                                                                                                                                                                                                                                                                             |
| `facets.id`           | string                    | 1           | The identifier of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `facets.type`         | string                    | 1           | The type of the list. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                       |
| `facets.name`         | Language map              | 1           | The name of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `suggestions`         | Collection                | 0 or 1      | The list of this collection's [suggestion collections](suggestions.md). It _MUST_ be omitted if the collection has no suggestion collections.                                                                                                                                                                                                                                                                                                              |
| `suggestions.id`      | string                    | 1           | The identifier of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `suggestions.type`    | string                    | 1           | The type of the list. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                       |
| `suggestions.name`    | Language map              | 1           | The name of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `links`               | array                     | 0 or 1      | Links to related resources that are not part of the data model. The integration layer _MUST_ include a link to the [Queryables](queryables-sortables.md#queryables) resource if the collection supports filtering its items by properties, and to the [Sortables](queryables-sortables.md#sortables) resource if the collection supports sorting its items by properties. It _MUST_ omit `links` if it includes no links. See [Links](resources.md#links). |
| `links[*]`            | object                    | 1           | A link object.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `links[*].href`       | string                    | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `links[*].rel`        | string                    | 1           | The URI of the link relation type. For a link to a Queryables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/queryables`. For a link to a Sortables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/sortables`.                                                                                                                                                                                               |
| `links[*].type`       | string                    | 0 or 1      | The media type of the linked resource. If it is set for a link to a Queryables or Sortables resource, its value _MUST_ be `application/schema+json`.                                                                                                                                                                                                                                                                                                       |
| `links[*].title`      | string                    | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it.                                                                                                                                                                                                                                                                                         |

### Example

An example of the response body of a collection that holds further collections:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/persons",
  "type": "CuratedCollection",
  "name": { "en": ["Persons"] },
  "totalItems": 2,
  "items": [
    {
      "id": "https://example.org/v1/collections/painters",
      "type": "CuratedCollection",
      "name": { "en": ["Painters"] }
    },
    {
      "id": "https://example.org/v1/collections/writers",
      "type": "CuratedCollection",
      "name": { "en": ["Writers"] }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections",
      "type": "CuratedCollection",
      "name": { "en": ["Collections"] }
    }
  ]
}
```

The response indicates that the 'Persons' collection groups two collections: one for 'Painters' and one for 'Writers'. The collection itself is a part of the 'Collections' collection.

An example of the response body of a collection that is divided into pages:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects",
  "type": "CuratedCollection",
  "name": { "en": ["Heritage objects"] },
  "totalItems": 195,
  "pageUriTemplate": "https://example.org/v1/collections/objects{?page}",
  "first": {
    "id": "https://example.org/v1/collections/objects?page=1",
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
      "id": "https://example.org/v1/collections/objects?page=2",
      "type": "Page"
    }
  },
  "last": {
    "id": "https://example.org/v1/collections/objects?page=20",
    "type": "Page"
  },
  "partOf": [
    {
      "id": "https://example.org/v1/collections",
      "type": "CuratedCollection",
      "name": { "en": ["Collections"] }
    }
  ]
}
```

The response indicates that this collection contains 195 entities, spread over 20 pages, and that its pages can be addressed by number. It includes the first page in `first`, with its items and a reference to the next page.

An example of the response body of a collection with several features:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/masterpieces",
  "type": "CuratedCollection",
  "name": { "en": ["Masterpieces"] },
  "totalItems": 195,
  "pageUriTemplate": "https://example.org/v1/collections/masterpieces{?page}",
  "first": {
    "id": "https://example.org/v1/collections/masterpieces?page=1",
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
      "id": "https://example.org/v1/collections/masterpieces?page=2",
      "type": "Page"
    }
  },
  "last": {
    "id": "https://example.org/v1/collections/masterpieces?page=20",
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
    "https://docs.nde.nl/integration-layer-api/rest/v0/simple-search",
    "https://docs.nde.nl/integration-layer-api/rest/v0/advanced-search"
  ],
  "facets": {
    "id": "https://example.org/v1/collections/masterpieces/facets",
    "type": "Collection",
    "name": { "en": ["Facets"] }
  },
  "suggestions": {
    "id": "https://example.org/v1/collections/masterpieces/suggestions",
    "type": "Collection",
    "name": { "en": ["Suggestions"] }
  },
  "links": [
    {
      "href": "https://example.org/v1/collections/masterpieces/queryables",
      "rel": "http://www.opengis.net/def/rel/ogc/1.0/queryables"
    },
    {
      "href": "https://example.org/v1/collections/masterpieces/sortables",
      "rel": "http://www.opengis.net/def/rel/ogc/1.0/sortables"
    }
  ]
}
```

The response indicates that this collection supports simple search, advanced search, facets and suggestions, and links to its Queryables and Sortables resources. Its pages can be addressed by number, and it includes the first page in `first`.

## Endpoint: Retrieve a page in a collection

The endpoint retrieves a page in a curated collection. The integration layer _MUST_ implement this endpoint for every collection it divides into [pages](#endpoint-retrieve-a-page-in-a-collection).

### HTTP request

`GET /{version}/collections/{collection}?page={page}`

### Path parameters

| Name         | Value type | Cardinality | Description                                                               |
| ------------ | ---------- | ----------- | ------------------------------------------------------------------------- |
| `version`    | string     | 1           | The version of the API. Example: `v1`.                                    |
| `collection` | string     | 1           | The path identifier of the collection. Example: `masterpieces` or `2222`. |

### Query parameters

| Name     | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`   | string     | 1           | The page to retrieve. If the collection has a [`pageUriTemplate`](resources.md#collection), the value is a page number. Otherwise it is a cursor that the integration layer returned in a page URI. See [Pagination](resources.md#page-navigation-and-cursor-navigation).                                                                                                                                                                                                                                                                                                                   |
| `q`      | string     | 0 or 1      | A keyword query for filtering the items. `q` is a plain string and is not tied to a language. If `q` is empty, the integration layer _MUST_ treat it as unset and apply no keyword filter. The integration layer defines the minimum and maximum length of a non-empty query, which properties and languages it matches, and how it matches them. Matching may depend on the response language — the same `q` can select different items in different response languages. See [Items in different languages](resources.md#items). Mutually exclusive with `search`.                         |
| `limit`  | number     | 0 or 1      | The maximum number of items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value. Mutually exclusive with `search`.                                                                                                                                                                                                                                                                                                  |
| `sortby` | string     | 0 or 1      | The sorting order of the items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. Mutually exclusive with `search`. |
| `search` | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search). Mutually exclusive with `q`, `limit` and `sortby`.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                         | Value type                | Cardinality | Description                                                                                                                                                                                                                                                                                                                           |
| ---------------------------- | ------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`                   | string                    | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                           |
| `id`                         | string                    | 1           | The identifier of the current page.                                                                                                                                                                                                                                                                                                   |
| `type`                       | string                    | 1           | The type of the page. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                        |
| `name`                       | Language map              | 0 or 1      | The name of the page, if the integration layer provides one.                                                                                                                                                                                                                                                                          |
| `items`                      | array                     | 1           | A list of the items in the collection that fall on this page.                                                                                                                                                                                                                                                                         |
| `items[*]`                   | CuratedCollection, Entity | 1           | A `CuratedCollection` or a specialisation, or a specialisation of `Entity`. If an `Entity`: the integration layer _SHOULD_ embed all its properties; a presentation layer does not have to issue a separate request to collect them. See the response body of endpoint [Retrieve an entity](entities.md#endpoint-retrieve-an-entity). |
| `prev`                       | Page                      | 0 or 1      | The previous page in the collection. Not set if there is no previous page.                                                                                                                                                                                                                                                            |
| `prev.id`                    | string                    | 1           | The identifier of the previous page in the collection.                                                                                                                                                                                                                                                                                |
| `prev.type`                  | string                    | 1           | The type of the previous page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                             |
| `next`                       | Page                      | 0 or 1      | The next page in the collection. Not set if there is no next page.                                                                                                                                                                                                                                                                    |
| `next.id`                    | string                    | 1           | The identifier of the next page in the collection.                                                                                                                                                                                                                                                                                    |
| `next.type`                  | string                    | 1           | The type of the next page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                 |
| `partOf`                     | CuratedCollection         | 0 or 1      | The collection to which the items contained by the page belong. It _MUST_ be set unless the page is embedded in the `first` property of its collection: the collection that contains it is the collection it belongs to.                                                                                                              |
| `partOf.id`                  | string                    | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                     |
| `partOf.type`                | string                    | 1           | The type of the collection. It _MUST_ be `CuratedCollection` or a specialisation.                                                                                                                                                                                                                                                     |
| `partOf.name`                | Language map              | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                           |
| `partOf.totalItems`          | number                    | 0 or 1      | The exact total number of items in the collection, being its further collections, its resources, or both. Not set if the exact total is too costly to calculate. Mutually exclusive with `partOf.estimatedTotalItems`.                                                                                                                |
| `partOf.estimatedTotalItems` | number                    | 0 or 1      | An estimate of the total number of items in the collection. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `partOf.totalItems`.                                                                                                                                              |
| `partOf.pageUriTemplate`     | string                    | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the pages can be addressed by number. See [Pagination](resources.md#pagination).                                                                                                          |
| `partOf.first`               | Page                      | 1           | The first page in the collection.                                                                                                                                                                                                                                                                                                     |
| `partOf.first.id`            | string                    | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                   |
| `partOf.first.type`          | string                    | 1           | The type of the first page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                |
| `partOf.last`                | Page                      | 0 or 1      | The last page in the collection. Not set if the last page is the same as the first page, or if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)).                                                                                                                    |
| `partOf.last.id`             | string                    | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                    |
| `partOf.last.type`           | string                    | 1           | The type of the last page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                 |

### Example

An example of the response body:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/masterpieces?page=3",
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
  "prev": {
    "id": "https://example.org/v1/collections/masterpieces?page=2",
    "type": "Page"
  },
  "next": {
    "id": "https://example.org/v1/collections/masterpieces?page=4",
    "type": "Page"
  },
  "partOf": {
    "id": "https://example.org/v1/collections/masterpieces",
    "type": "CuratedCollection",
    "name": { "en": ["Masterpieces"] },
    "totalItems": 195,
    "pageUriTemplate": "https://example.org/v1/collections/masterpieces{?page}",
    "first": {
      "id": "https://example.org/v1/collections/masterpieces?page=1",
      "type": "Page"
    },
    "last": {
      "id": "https://example.org/v1/collections/masterpieces?page=20",
      "type": "Page"
    }
  }
}
```

The response indicates that this page contains items (`items`), is related to a previous page (`prev`) and a next page (`next`) and its items are part of a collection (`partOf`). The `partOf` refers to the first page of the collection and, because the integration layer knows it, to the last page.
