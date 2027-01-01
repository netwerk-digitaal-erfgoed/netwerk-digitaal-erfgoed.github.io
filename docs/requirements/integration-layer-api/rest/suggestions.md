---
slug: /integration-layer-api/rest/suggestions
sidebar_position: 10
---

# Suggestions

## Introduction

A suggestion is a value displayed as a user types, such as a keyword, a name, or a facet value. For example: if a user types 'rem', suggestions might be 'Rembrandt' or 'Rem Koolhaas'. Suggestions help users save time. A user can select one of the suggested values and find resources matching the suggestion. This functionality is also known as autocompletion or typeahead.

Suggestions are tied to a particular collection — the context collection — ensuring that results remain within the context of that collection. An integration layer _MAY_ offer suggestions for any collection, except for a suggestion collection itself.

Suggestions are optional. An integration layer _MAY_ implement them, depending on its requirements. An integration layer advertises the suggestion collections it supports for a collection in the [`suggestions` property](resources.md#collection) of that collection. The property points to the list of suggestion collections, which a presentation layer retrieves with endpoint [Retrieve the suggestion collections of a collection](#endpoint-retrieve-the-suggestion-collections-of-a-collection).

## Data model

| Name                  | Description                                                                                                                                                     |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Collection            | An ordered list of resources. See [Collection](resources.md#collection).                                                                                        |
| Suggestion Collection | An ordered list of suggestion items. Every item points to a resource of one of the types listed in the collection's `valueTypes`. Specialisation of Collection. |
| Suggestion Item       | A selectable option within a Suggestion Collection, pointing to a resource within the context collection. Specialisation of Resource.                           |
| Resource              | A 'thing' of a certain type. Every value of a suggestion item is a resource. See [Resources](resources.md).                                                     |
| Keyword Value         | A keyword matching a suggestion query, e.g. 'windmill'. The keyword can be used as input to search for resources and find all that match it.                    |
| Facet Value           | A value of a facet item, matching a suggestion query, e.g. the name 'Jan de Vries'. See [Facets](facets.md).                                                    |
| Entity                | An identifiable 'thing' relevant to heritage, matching a suggestion query, e.g. a heritage object named 'A Watermill'. See [Entities](entities.md).             |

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

class SuggestionCollection["Suggestion Collection"] {
  value types
}

class SuggestionItem["Suggestion Item"] {
  relevance
}

class KeywordValue["Keyword Value"]

class FacetValue["Facet Value"]

class Entity {
  <<abstract>>
}

Collection <|-- SuggestionCollection
Resource <|-- KeywordValue
Resource <|-- FacetValue
Resource <|-- Entity
Resource <|-- Collection
Resource <|-- SuggestionItem
Collection --> Collection : suggestions
Collection --> Collection : belongs to
Collection *-- SuggestionCollection : items
SuggestionCollection --> Collection : part of
SuggestionCollection *-- SuggestionItem : items
SuggestionItem --> Resource : value
```

## Suggestion collections

An integration layer _MAY_ offer several suggestion collections for a collection, each with its own purpose. Every suggestion collection lists its resource types in `valueTypes`, so a presentation layer knows what it can expect before a user types anything. An type in `valueTypes` may be abstract — for example, `Entity` covers every entity type, such as `CreativeWork` and `Person`.

An integration layer decides which suggestion collections it supports. An integration layer could offer the suggestion collections underneath for a [curated collection](collections.md) of heritage objects:

- **Keywords**. The `value` of a suggestion item is a keyword that matches the query, such as 'windmill'. A presentation layer uses the keyword as input to search, to find the objects that match it. The `valueTypes` are `["KeywordValue"]`.
- **Entities**. The `value` of a suggestion item is an entity that matches the query, such as a heritage object named 'A Watermill'. A presentation layer can take the user straight to a suggested entity, by [retrieving it](entities.md#endpoint-retrieve-an-entity). The `valueTypes` are `["Entity"]`.
- **Combinations of keywords and entities**. The `value` of a suggestion item is a keyword or an entity. A presentation layer shows both to a user. The `valueTypes` are `["KeywordValue", "Entity"]`.

An integration layer may offer a single suggestion collection instead of all three. It may also offer others, such as a collection of [facet values](facets.md) in the context of a facet collection. Such a suggestion collection can be narrowed by the [search context](#search-context) of the facet collection.

## Search strategies

Suggestions can be found by using different search strategies. The integration layer decides which strategy fits best. Common strategies include:

- **Prefix search**. Prefix search restricts results to strings that start with the user's input. For example, the query `mil` will return `mill`, but not `windmill`. This strategy is optimised for speed and predictability; it is best suited for scenarios where users are searching for specific resources by their primary name or when the integration layer wants to encourage an 'autocomplete-as-you-type' experience starting from the first letter.
- **Infix search**. Infix search is a more flexible matching that looks for a query anywhere within a string. For example, the query `mil` will return `mill` and `windmill`. This is the recommended strategy when the integration layer wants users to discover resources using parts of a name, even if they do not know exactly how the name begins. Be aware that infix search can be more computationally expensive than prefix search.

## Search context

A suggestion collection belongs to a context collection: the collection whose items the suggestions are based on. By default, the suggestion items are based on all items of that context collection.

The user's search in the context collection can narrow that set. For example, a suggestion collection can belong to a [facet collection](facets.md). The facet collection already contains only the facet items that match the search context of its parent collection. The suggestions must then be based on those same facet items, not on all values in the facet collection's default view. This is the **search context** of the suggestion collection.

Only an [advanced search](advanced-search.md#endpoint-advanced-search) can serve as the search context: an advanced search produces an identifier that the suggestion collection can refer to. A presentation layer that uses a [simple search](simple-search.md#endpoint-simple-search) in the context collection must therefore turn it into an advanced search with the same conditions.

The presentation layer passes the identifier of that advanced search in the `context` query parameter when it retrieves the suggestion collection. The integration layer _MUST_ validate that the identifier identifies an advanced search of the context collection. If it does not, the integration layer _MUST_ respond with a `400` status code.

The user's query in the suggestion collection is the `q` query parameter. It filters the suggestion items, not the items of the context collection. The two searches are independent: the search context selects the items on which the suggestions are based, and `q` selects which suggestion items are returned. Without a search context, the suggestions cover all items of the context collection.

A suggestion collection on a collection that is not a facet collection can use a search context in the same way, for example to suggest only values that occur in the current search results.

An example request for suggestions on a facet collection within a search context:

```http
GET /v1/collections/objects/facets/creators/suggestions/values?q=rem&context=<facet-search-id>
Host: example.org
```

The `context` identifier is an advanced search of the facet collection. It is the same identifier that appears as the `search` parameter in the URIs of that advanced search. That advanced search may itself contain a `context` for the facet collection's parent collection. See the [search context of a facet collection](facets.md#search-context).

## Endpoint: Retrieve the suggestion collections of a collection

The endpoint retrieves all suggestion collections of a collection. The integration layer _MUST_ implement this endpoint if it supports suggestions.

### HTTP request

`GET /{version}/{collection-path}/suggestions`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                                                  |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------ |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                                       |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/objects/facets/creators`. |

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

| Name                     | Value type           | Cardinality | Description                                                                                                                                                                      |
| ------------------------ | -------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`               | string               | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                      |
| `id`                     | string               | 1           | The identifier of the collection.                                                                                                                                                |
| `type`                   | string               | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                       |
| `name`                   | Language map         | 1           | The name of the collection.                                                                                                                                                      |
| `totalItems`             | number               | 0 or 1      | The exact total number of suggestion collections. Not set if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                          |
| `estimatedTotalItems`    | number               | 0 or 1      | An estimate of the total number of suggestion collections. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `totalItems`. |
| `items`                  | array                | 1           | A list of the suggestion collections of the context collection.                                                                                                                  |
| `items[*]`               | SuggestionCollection | 1           | A suggestion collection.                                                                                                                                                         |
| `items[*].id`            | string               | 1           | The identifier of the suggestion collection.                                                                                                                                     |
| `items[*].type`          | string               | 1           | The type of the suggestion collection. It _MUST_ be `SuggestionCollection` or a specialisation.                                                                                  |
| `items[*].name`          | Language map         | 1           | The name of the suggestion collection.                                                                                                                                           |
| `items[*].valueTypes`    | array                | 1           | The resource types that the `value` of a suggestion item in the suggestion collection points to.                                                                                 |
| `items[*].valueTypes[*]` | string               | 1           | A type of resource, such as `KeywordValue` or `CreativeWork`. The type also covers the specialisations of that type, e.g. `Entity` covers `CreativeWork` and `Person`.           |
| `belongsTo`              | Collection           | 1           | The context collection that this is the list of suggestion collections for.                                                                                                      |
| `belongsTo.id`           | string               | 1           | The identifier of the context collection.                                                                                                                                        |
| `belongsTo.type`         | string               | 1           | The type of the context collection. It _MUST_ be `Collection` or a specialisation.                                                                                               |
| `belongsTo.name`         | Language map         | 1           | The name of the context collection.                                                                                                                                              |

The integration layer _MUST NOT_ divide this collection into pages. The response body therefore does not contain `first` or `last`.

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects/suggestions
Host: example.org
```

The request indicates that the integration layer should return all suggestion collections of a curated collection (`objects`).

An example of the response body of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/suggestions",
  "type": "Collection",
  "name": { "en": ["Suggestions"] },
  "totalItems": 3,
  "items": [
    {
      "id": "https://example.org/v1/collections/objects/suggestions/keywords",
      "type": "SuggestionCollection",
      "name": { "en": ["Keyword suggestions"] },
      "valueTypes": ["KeywordValue"]
    },
    {
      "id": "https://example.org/v1/collections/objects/suggestions/entities",
      "type": "SuggestionCollection",
      "name": { "en": ["Entity suggestions"] },
      "valueTypes": ["Entity"]
    },
    {
      "id": "https://example.org/v1/collections/objects/suggestions/combinations",
      "type": "SuggestionCollection",
      "name": { "en": ["Keyword and entity suggestions"] },
      "valueTypes": ["KeywordValue", "Entity"]
    }
  ],
  "belongsTo": {
    "id": "https://example.org/v1/collections/objects",
    "type": "CuratedCollection",
    "name": { "en": ["Objects"] }
  }
}
```

The response indicates that the integration layer supports three suggestion collections for a curated collection (`objects`). A presentation layer can choose any, depending on its requirements.

## Endpoint: Retrieve a suggestion collection

The endpoint retrieves the suggestion items of a suggestion collection that match a query. The `value` of a suggestion item is a resource, such as a keyword, a facet value, or an entity. A presentation layer can use a suggested resource as input to search and find the resources that match it. The integration layer _MUST_ implement this endpoint if it supports suggestions.

### HTTP request

`GET /{version}/{collection-path}/suggestions/{suggestion}`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                                                  |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------ |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                                       |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/objects/facets/creators`. |
| `suggestion`      | string     | 1           | The path identifier of the suggestion collection. Example: `keywords` or `6666`.                             |

### Query parameters

| Name      | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ---------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `q`       | string     | 1           | A keyword query for filtering the suggestion items. `q` is a plain string and is not tied to a language. The integration layer defines the minimum and maximum length, which languages it matches, and how it matches them, e.g. by using prefix or infix search. Matching may depend on the response language — the same `q` can select different suggestion items in different response languages. See [Items in different languages](resources.md#items).                                                                                                                                                    |
| `limit`   | number     | 0 or 1      | The maximum number of suggestion items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value.                                                                                                                                                                                                                                                                                                                                             |
| `sortby`  | string     | 0 or 1      | The sorting order of the suggestion items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), such as `relevance` or `value`, optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the suggestion items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. |
| `context` | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search) of the context collection. It selects the items on which the suggestion items are based. See the [search context](#search-context).                                                                                                                                                                                                                                                                                                                                                                                         |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                      | Value type      | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | --------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`                | string          | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                                                 |
| `id`                      | string          | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                           |
| `type`                    | string          | 1           | The type of the collection. It _MUST_ be `SuggestionCollection` or a specialisation.                                                                                                                                                                                                                                                                        |
| `name`                    | Language map    | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                 |
| `valueTypes`              | array           | 1           | A list of resource types that the `value` of a suggestion item in the collection points to.                                                                                                                                                                                                                                                                 |
| `valueTypes[*]`           | string          | 1           | A type of resource, such as `KeywordValue` or `CreativeWork`. The type also covers the specialisations of that type, e.g. `Entity` covers `CreativeWork` and `Person` .                                                                                                                                                                                     |
| `totalItems`              | number          | 1           | The exact total number of suggestion items in the collection.                                                                                                                                                                                                                                                                                               |
| `items`                   | array           | 1           | A list of suggestion items. Empty if no suggestions matched the query.                                                                                                                                                                                                                                                                                      |
| `items[*]`                | SuggestionItem  | 1           | A suggestion item.                                                                                                                                                                                                                                                                                                                                          |
| `items[*].type`           | string          | 1           | The type of the suggestion item. It _MUST_ be `SuggestionItem`.                                                                                                                                                                                                                                                                                             |
| `items[*].relevance`      | number          | 1           | The relevance of the suggestion to the query. It _MUST_ be a whole number between 0 (not relevant) and 100 (relevant).                                                                                                                                                                                                                                      |
| `items[*].value`          | Resource        | 1           | The resource that the suggestion points to. Its type _MUST_ be one of the collection's `valueTypes` or a specialisation of one, such as a `KeywordValue`, a `FacetValue` or an `Entity`. If an `Entity`: the integration layer _SHOULD_ embed all its properties; a presentation layer does not have to issue a separate request to retrieve them.          |
| `items[*].value.id`       | string          | 0 or 1      | The identifier of the value. Not set if the value has no identity, such as a `KeywordValue` or `FacetValue`.                                                                                                                                                                                                                                                |
| `items[*].value.type`     | string or array | 1           | The type of the value. For an `Entity`, it _MUST_ be an array of strings. For another resource, it _MUST_ be a string. Each type _MUST_ be one of the `valueTypes` of the collection or a specialisation of one.                                                                                                                                            |
| `items[*].value.@context` | string          | 0 or 1      | The JSON-LD context of the entity vocabulary of the value. Set only if the value is an Entity.                                                                                                                                                                                                                                                              |
| `items[*].value.name`     | Language map    | 1           | The name of the value.                                                                                                                                                                                                                                                                                                                                      |
| `links`                   | array           | 0 or 1      | Links to related resources that are not part of the data model. The integration layer _MUST_ include a link to the [Sortables](queryables-sortables.md#sortables) resource if the collection supports sorting its items by properties. It _MUST_ omit `links` if it includes no links. See [Links](resources.md#links).                                     |
| `links[*]`                | object          | 1           | A link object.                                                                                                                                                                                                                                                                                                                                              |
| `links[*].href`           | string          | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                        |
| `links[*].rel`            | string          | 1           | The URI of the link relation type. For a link to a Queryables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/queryables`. For a link to a Sortables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/sortables`.                                                                                                |
| `links[*].type`           | string          | 0 or 1      | The media type of the linked resource. If it is set for a link to a Queryables or Sortables resource, its value _MUST_ be `application/schema+json`.                                                                                                                                                                                                        |
| `links[*].title`          | string          | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it.                                                                                                                                                                                          |
| `partOf`                  | array           | 1           | The collection that lists the suggestion collections of a collection, including this one. A suggestion collection is always part of exactly one such list; this array therefore contains one entry. See the response body of endpoint [Retrieve the suggestion collections of a collection](#endpoint-retrieve-the-suggestion-collections-of-a-collection). |
| `partOf[*]`               | Collection      | 1           | The collection that lists the suggestion collections of a collection.                                                                                                                                                                                                                                                                                       |
| `partOf[*].id`            | string          | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                           |
| `partOf[*].type`          | string          | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                  |
| `partOf[*].name`          | Language map    | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                 |

The integration layer _MUST NOT_ divide this collection into pages. The response body therefore does not contain `first` or `last`.

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects/suggestions/combinations?q=mil
Host: example.org
```

The request indicates that the integration layer should return the suggestion items of a suggestion collection (`combinations`) of a curated collection (`objects`) matching a specific query (`mil`).

An example of the response body of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/suggestions/combinations?q=mil",
  "type": "SuggestionCollection",
  "name": { "en": ["Keyword and entity suggestions"] },
  "valueTypes": ["KeywordValue", "Entity"],
  "totalItems": 2,
  "items": [
    {
      "type": "SuggestionItem",
      "relevance": 98,
      "value": {
        "type": "KeywordValue",
        "name": { "en": ["mill"] }
      }
    },
    {
      "type": "SuggestionItem",
      "relevance": 92,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/5678",
        "type": ["CreativeWork"],
        "name": { "en": ["Windmill at Wijk bij Duurstede"] }
        // Other properties...
      }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/suggestions",
      "type": "Collection",
      "name": { "en": ["Suggestions"] }
    }
  ]
}
```

## Anatomy of retrieving suggestions

Retrieving suggestions works in a few steps. A presentation layer first discovers which suggestion collections the context collection offers, then requests suggestions as the user types, and finally uses the selected suggestion item's value to search for or retrieve resources. The last step depends on the value of the suggestion item.

1. **Discover suggestions.** The context collection sets its [`suggestions` property](resources.md#collection) if it offers suggestions. The property points to the collection's list of suggestion collections.
2. **Retrieve the suggestion collections.** A presentation layer requests the context collection's list of [suggestion collections](#endpoint-retrieve-the-suggestion-collections-of-a-collection). The list tells the presentation layer which types of value each suggestion collection returns.
3. **Retrieve the Sortables.** The suggestion collection's [`links` property](resources.md#links) points to its [Sortables resource](queryables-sortables.md#sortables). The presentation layer requests it to learn which properties the suggestion items may be sorted on. It builds every `sortby` parameter value from the property names that the Sortables declares.
4. **Send the suggestion request.** As the user types, a presentation layer sends a `GET` request to the suggestion collection that it wants to show, such as `keywords`, `entities` or `combinations`. It passes the user's input in `q`. It passes the search identifier in `context` if the suggestions must cover a search. Each request can limit the number of suggestion items with `limit` and order them with `sortby`.
5. **Use the value of the selected suggestion item.** When the user selects a suggestion item, the presentation layer uses its `value` to find or show the matching resources. What it does depends on the type of the value:
   - **If a `KeywordValue`**, the presentation layer executes a [simple search](simple-search.md#endpoint-simple-search) or an [advanced search](advanced-search.md#endpoint-advanced-search) of the context collection. It uses the keyword's `name` in the response language as the `q` value.
   - **If an `Entity`**, the presentation layer can show it straight away because the suggestion response embeds its properties. It can also [retrieve the entity](entities.md#endpoint-retrieve-an-entity) to request its full details.
   - **If a `FacetValue`**, the presentation layer uses it in a [facet filter](advanced-search.md#filters) on the [dimension](facets.md#dimension) of the facet collection, the same way as a facet item's value.

The `suggestions` property, the list of suggestion collections, the `links` property and the Sortables resources are discovery, not part of the retrieval itself. They change only when the collection changes. A presentation layer can retrieve them once, cache them and reuse them; the [caching](rules.md#caching) headers of the responses determine for how long.

The following sequence diagram shows the requests for this example, where the presentation layer sorts the suggestion items and the user selects a keyword to search:

```mermaid
sequenceDiagram
    participant PL as Presentation layer
    participant IL as Integration layer

    Note over PL,IL: 1. Discover suggestions
    PL->>IL: GET /v1/collections/objects
    IL-->>PL: Collection with the `suggestions` property

    Note over PL,IL: 2. Retrieve the suggestion collections
    PL->>IL: GET /v1/collections/objects/suggestions
    IL-->>PL: List of suggestion collections with their `valueTypes`

    Note over PL,IL: 3. Retrieve the Sortables
    PL->>IL: GET /v1/collections/objects/suggestions/combinations/sortables
    IL-->>PL: JSON Schema with the sortable properties

    Note over PL,IL: 4. Send the suggestion request
    PL->>IL: GET /v1/collections/objects/suggestions/combinations?q=mil&sortby=-relevance
    IL-->>PL: Suggestion collection with suggestion items

    Note over PL,IL: 5. Use the value of the selected suggestion item
    alt KeywordValue
        PL->>IL: GET /v1/collections/objects?q=mill
        IL-->>PL: Collection with matching items
    else Entity (optional)
        PL->>IL: GET /v1/entities/5678
        IL-->>PL: Entity with its full details
    end
```
