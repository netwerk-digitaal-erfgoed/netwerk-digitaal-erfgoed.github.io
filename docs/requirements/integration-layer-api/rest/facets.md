---
slug: /integration-layer-api/rest/facets
sidebar_position: 9
---

# Facets

## Introduction

A facet is a collection of values that a user can pick to narrow down a search. For example, a 'Creator' facet holds the creators of heritage objects, a 'Place of birth' facet holds the birth places of persons.

In this specification, the word _facet_ always means a **facet collection**: a list of categorised values for narrowing a search. The 'Creator' facet is the list of all creators, not one creator. A facet is a collection of **facet items**; one **facet item** is one option in that list, such as 'Jan de Vries', and the thing a facet item points to is its **value**, such as an [entity](entities.md). Search engines use other words for the same things. Elasticsearch calls a facet an _aggregation_ and the facet items _buckets_. Apache Solr calls a facet a _facet field_.

A presentation layer can browse the facet items in a facet collection, filter them, and ask for suggestions for them — just like any other collection. What makes a facet collection special is what its items hold: each item points to a value a user can use to narrow a search.

Facets are tied to a particular collection — the context collection — ensuring that results remain within the context of that collection. An integration layer _MAY_ offer facets for any collection, except for a facet collection itself. Facet results are not part of the response of the context collection or of one of its pages. A presentation layer requests each facet collection separately from its [own endpoint](facets.md#endpoint-retrieve-a-facet-collection).

Facets are optional. An integration layer _MAY_ implement them, depending on its requirements. An integration layer advertises the facet collections it supports for a collection in the [`facets` property](resources.md#collection) of that collection. The property points to the list of facet collections, which a presentation layer retrieves with the endpoint [Retrieve the facet collections of a collection](#endpoint-retrieve-the-facet-collections-of-a-collection).

## Data model

| Name                     | Description                                                                                                                                                                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Collection               | An ordered list of resources. See [Collection](resources.md#collection).                                                                                                                                                                                                                                      |
| Page                     | An ordered sublist of resources within a Collection. See [Page](resources.md#page).                                                                                                                                                                                                                           |
| Facet Collection         | An ordered list of facet items. Specialisation of Collection.                                                                                                                                                                                                                                                 |
| Facet Page               | An ordered sublist of facet items within a Facet Collection. Specialisation of Page.                                                                                                                                                                                                                          |
| Facet Item               | A selectable option within a Facet Collection or Facet Page, pointing to a resource. Specialisation of Resource.                                                                                                                                                                                              |
| Resource                 | A 'thing' of a certain type. Every value of a facet item is a resource. See [Resources](resources.md).                                                                                                                                                                                                        |
| Facet Value              | A value of a facet item, e.g. a value with the name 'Jan de Vries'. An integration layer uses a Facet Value to group several resources that have the same name in the response language into one facet item. It has no identity of its own.                                                                   |
| Facet Boolean Value      | A value of a facet item that represents a boolean, such as whether an item has an image. It has a `name` and a `value` that is either `true` or `false`. Specialisation of Facet Value.                                                                                                                       |
| Facet Range Value        | A value of a facet item that covers a range, such as the years 1900 to 1950 or an age from 30 to 40. It has a `name`, a lower bound `min` and an upper bound `max`. It has no form of its own: a range value is either a Facet Date Range Value or a Facet Number Range Value. Specialisation of Facet Value. |
| Facet Date Range Value   | A range of dates, such as the years 1900 to 1950. Its `min` and `max` are dates in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601). Specialisation of Facet Range Value.                                                                                                                                   |
| Facet Number Range Value | A range of numbers, such as an age from 30 to 40. Its `min` and `max` are numbers. Specialisation of Facet Range Value.                                                                                                                                                                                       |
| Entity                   | An identifiable 'thing' relevant to heritage. See [Entities](entities.md).                                                                                                                                                                                                                                    |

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

class Page

class FacetCollection["Facet Collection"] {
  dimension
}

class FacetPage["Facet Page"]

class FacetItem["Facet Item"] {
  count
}

class FacetValue["Facet Value"]

class FacetBooleanValue["Facet Boolean Value"] {
  value
}

class FacetRangeValue["Facet Range Value"] {
  <<abstract>>
  min
  max
}

class FacetDateRangeValue["Facet Date Range Value"]
class FacetNumberRangeValue["Facet Number Range Value"]

class Entity {
  <<abstract>>
}

Collection <|-- FacetCollection
Page <|-- FacetPage
FacetValue <|-- FacetBooleanValue
FacetValue <|-- FacetRangeValue
FacetRangeValue <|-- FacetDateRangeValue
FacetRangeValue <|-- FacetNumberRangeValue
Resource <|-- FacetValue
Resource <|-- Entity
Resource <|-- Collection
Resource <|-- Page
Resource <|-- FacetItem
Collection --> Collection : belongs to, facets, suggestions
Collection *-- FacetCollection : items
FacetCollection --> Collection : part of
FacetCollection --> FacetPage : first, last
FacetCollection *-- FacetItem : items
FacetPage --> FacetCollection : part of
FacetPage --> FacetPage : previous, next
FacetPage *-- FacetItem : items
FacetItem --> Resource : value
```

## Facet collections

The integration layer determines which facet collections to support. For example, an integration layer that exposes information about:

- **paintings** defines the facet collection 'Technique', to categorise the techniques used for creating the works of art;
- **military personnel** defines the facet collection 'Military rank', to categorise the ranks of the persons;
- **cars** defines the facet collection 'Colour', to categorise the primary colours of the cars.

The following table lists some common facet collections:

**For heritage objects**:

| Name               | Description                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Type               | The types of heritage objects, e.g. 'Building', 'Painting'.                                                  |
| Subject            | The subjects of heritage objects, e.g. 'Landscape', 'War'.                                                   |
| Material           | The materials used for creating heritage objects, e.g. 'Wood', 'Paper'.                                      |
| Creator            | The creators of heritage objects, e.g. 'Vincent van Gogh', 'Rembrandt'.                                      |
| Made in century    | The dates of creation of heritage objects grouped by century, e.g. '17th century', '18th century'.           |
| Made in place      | The places of creation of heritage objects, e.g. 'Amsterdam', 'The Hague'.                                   |
| Has image          | Whether heritage objects have an image, e.g. 'Yes', 'No'.                                                    |
| Publisher          | The data providers that publish information about heritage objects, e.g. 'Rijksmuseum', 'National Archives'. |
| Part of collection | The collections a heritage object belongs to, e.g. 'Masterpieces', 'Great for kids'.                         |

**For persons**:

| Name               | Description                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| Place of birth     | The places of birth of persons, e.g. 'Amsterdam', 'The Hague'.                                      |
| Occupation         | The occupations of persons, e.g. 'Blacksmith', 'Mayor'.                                             |
| Publisher          | The data providers that publish information about persons, e.g. 'Rijksmuseum', 'National Archives'. |
| Part of collection | The collections a person belongs to, e.g. 'Notable Dutch artists'.                                  |

### Dimension

A facet collection groups the items of its context collection by a **dimension**: a queryable of the context collection. The dimension is usually a property of the items, such as `creator` or `dateCreated`. It can also be a derived value, such as a century derived from `dateCreated`, or a boolean derived from whether an item has an image. The integration layer _MUST_ choose a dimension that the context collection's [Queryables resource](queryables-sortables.md#queryables) declares.

The integration layer _MUST_ make the value of a facet item usable in a filter on the dimension. A presentation layer uses the value itself as the operand, except for a range value, where it uses its bounds, and a boolean value, where it uses its `value` property. See [Filters](advanced-search.md#filters).

## Facet items

A facet item points to a value: an [Entity](entities.md), a [Collection](resources.md#collection) or a `FacetValue`. Every value has a `name`, but only an Entity or a Collection has an `id`; a `FacetValue` does not.

An integration layer _MAY_ choose how a facet item's value represents the resources behind it:

- **A resource with an `id`.** It stands for one single thing. The facet therefore has a separate item for every resource, even when several resources have the same name. Each item has its own `id` and its own `count`. In a 'Creator' facet, the entity 'Jan de Vries' with the ID `https://example.org/v1/entities/1234` has a `count` of 12: twelve heritage objects have this person as their creator. If three different persons are all called 'Jan de Vries', the facet has three items named 'Jan de Vries', each with its own `id` and `count`; a user sees the same name three times.
- **A `FacetValue`.** It does not have an `id` and stands for several resources that share a name in the response language. The facet groups them into one item. Its `count` is the total number of occurrences of all of them together. If the same 'Creator' facet uses a `FacetValue` for the three persons called 'Jan de Vries', it has one item named 'Jan de Vries' without an `id`, and its `count` is the sum of their occurrences.

An integration layer _MAY_ make this choice for each facet collection separately.

Grouping by name has a consequence for languages. The integration layer groups resources by their name in the response language, and a name can differ per language. The same resources can therefore form different facet items in different languages: the number of facet items, and therefore `totalItems`, can differ per language, and an item can have a different `count`. This is an exception to the rule for unfiltered collections in [Items](resources.md#items): a facet collection's `totalItems` counts facet items, not resources. Every resource is still available in every language, though; only its grouping differs.

The integration layer _MUST_ use the same kind of value for all items in a facet collection. This makes sure a presentation layer can present every item in the same way. A 'Creator' facet therefore uses either entities or `FacetValue`s, not a mixture of the two.

The integration layer _MAY_ omit a facet item for a value that has no occurrences. Only values that occur need an item.

### Range values

A `FacetRangeValue` is a `FacetValue` that covers a range instead of one value. For example, it can cover the years 1900 to 1950 or an age from 30 to 40. It has a `name` for display, a lower bound `min`, and an upper bound `max`.

The `type` of a range value tells a presentation layer whether `min` and `max` are dates or numbers. The integration layer _MUST_ use [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) dates for the `min` and `max` of a `FacetDateRangeValue`, such as '1900', '1900-01' or '1900-01-01', and numbers for the `min` and `max` of a `FacetNumberRangeValue`.

A facet item with a `FacetNumberRangeValue` looks like this:

```json
{
  "type": "FacetItem",
  "count": 23,
  "value": {
    "type": "FacetNumberRangeValue",
    "name": { "en": ["30–39"] },
    "min": 30,
    "max": 40
  }
}
```

The integration layer _MUST_ include the lower bound and exclude the upper bound when it defines a range value. For example, the value '1900–1909' has a `min` of `1900-01-01` and a `max` of `1910-01-01`: it covers 1 January 1900 up to, but not including, 1 January 1910. The integration layer _MAY_ leave out the lower bound or the upper bound of a range value: the value 'before 1500' has no upper bound, and the value 'after 1900' has no lower bound.

The integration layer _MUST NOT_ mix range values of different types in one facet collection, for example `FacetDateRangeValue`s together with `FacetNumberRangeValue`s. This makes sure a presentation layer can display the range values correctly. The integration layer _MAY_ return the range values of a facet collection in any order. If the client does not ask for a particular order, the integration layer _SHOULD_ return them from the lowest to the highest, so that a presentation layer can place them in the right order, for example on the axis of a histogram.

The `name` is a language map with the label of the value. The integration layer may use any literal in it, such as '1900–1950', 'between 1900 and 1950', or '1900 to 1950'. A presentation layer _MUST NOT_ read the bounds out of the literals in the `name` language map — it must use the `min` and `max` properties. A presentation layer can use the bounds to place every facet value on a scale. It can draw a histogram, with one bar per value from its lower bound to its upper bound. It can draw a timeline, with one band per value that shows how long the range lasts.

### Boolean values

A `FacetBooleanValue` is a `FacetValue` that represents a boolean for the dimension. It has a `name` for display and a `value` that is either `true` or `false`. For example, a 'Has image' facet has one item for items with an image and one item for items without one:

```json
[
  {
    "type": "FacetItem",
    "count": 120,
    "value": {
      "type": "FacetBooleanValue",
      "name": { "en": ["Yes"] },
      "value": true
    }
  },
  {
    "type": "FacetItem",
    "count": 75,
    "value": {
      "type": "FacetBooleanValue",
      "name": { "en": ["No"] },
      "value": false
    }
  }
]
```

The `name` is a language map with the label of the value. The integration layer may use any literal in it, such as 'Yes' and 'No', or 'With image' and 'Without image'. The name is language-dependent and can differ per language. The `value` is language-independent: it is the same in every language. A presentation layer _MUST NOT_ read the boolean out of the literals in `name` — it must use the `value` property.

Unlike other `FacetValue`s, the resources that a `FacetBooleanValue` groups do not share a name; they share the boolean `value`. The name is only a label.

## Search context

A facet collection belongs to a context collection: the collection whose items the facet values categorise. By default, the facet items are based on all items of that context collection.

The user's search in the context collection narrows that set. For example, if the user searched the context collection for `rembrandt`, the facet collection contains only facet items that occur in the items matching `rembrandt`, and the counts apply to those items only. This is the **search context** of the facet collection.

Only an [advanced search](advanced-search.md#endpoint-advanced-search) can serve as the search context: an advanced search produces an identifier that the facet collection can refer to. A presentation layer that uses a [simple search](simple-search.md#endpoint-simple-search) in the context collection must therefore turn it into an advanced search with the same conditions.

The presentation layer passes the identifier of that advanced search in the `context` query parameter when it retrieves the facet collection or a page in it. It can also put the identifier in the `context` property of a [search object](advanced-search.md#search-object) when it uses an [advanced search](advanced-search.md#endpoint-advanced-search) of the facet collection itself. The integration layer _MUST_ validate that the identifier identifies an advanced search of the context collection. If it does not, the integration layer _MUST_ respond with a `400` status code.

The user can also search within the facet collection itself, for example to find one creator in a long list of creators. That search filters the facet items, not the items of the context collection. The `q`, `limit` and `sortby` query parameters provide a simple search of the facet items. The `search` query parameter and the facet collection's own advanced search endpoint provide an advanced search of them.

The two searches are independent: the search context selects the items on which the facet items are based, and the search in the facet collection selects which facet items are shown. Without a search context, the facet items cover all items of the context collection. Without a search in the facet collection, no facet items are filtered out.

An advanced search of a facet collection can itself serve as the context of a [suggestion collection](suggestions.md#search-context) on that facet collection.

## Endpoint: Retrieve the facet collections of a collection

The endpoint retrieves all facet collections of a collection. The integration layer _MUST_ implement this endpoint if it supports facets.

### HTTP request

`GET /{version}/{collection-path}/facets`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                               |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                    |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/3333`. |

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

| Name                  | Value type      | Cardinality | Description                                                                                                                                                                 |
| --------------------- | --------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`            | string          | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                 |
| `id`                  | string          | 1           | The identifier of the collection.                                                                                                                                           |
| `type`                | string          | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                  |
| `name`                | Language map    | 1           | The name of the collection.                                                                                                                                                 |
| `totalItems`          | number          | 0 or 1      | The exact total number of facet collections. Not set if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                          |
| `estimatedTotalItems` | number          | 0 or 1      | An estimate of the total number of facet collections. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `totalItems`. |
| `items`               | array           | 1           | A list of the facet collections of the context collection.                                                                                                                  |
| `items[*]`            | FacetCollection | 1           | A facet collection.                                                                                                                                                         |
| `items[*].id`         | string          | 1           | The identifier of the facet collection.                                                                                                                                     |
| `items[*].type`       | string          | 1           | The type of the facet collection. It _MUST_ be `FacetCollection` or a specialisation.                                                                                       |
| `items[*].name`       | Language map    | 1           | The name of the facet collection.                                                                                                                                           |
| `belongsTo`           | Collection      | 1           | The context collection that this is the list of facet collections for.                                                                                                      |
| `belongsTo.id`        | string          | 1           | The identifier of the collection.                                                                                                                                           |
| `belongsTo.type`      | string          | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                  |
| `belongsTo.name`      | Language map    | 1           | The name of the collection.                                                                                                                                                 |

The integration layer _MUST NOT_ divide this collection into pages. The response body therefore does not contain `first` or `last`.

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects/facets
Host: example.org
```

The request indicates that the integration layer should return all facet collections of a curated collection (`objects`).

An example of the response body of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets",
  "type": "Collection",
  "name": { "en": ["Facets"] },
  "totalItems": 4,
  "items": [
    {
      "id": "https://example.org/v1/collections/objects/facets/creators",
      "type": "FacetCollection",
      "name": { "en": ["Creator"] }
    },
    {
      "id": "https://example.org/v1/collections/objects/facets/centuries",
      "type": "FacetCollection",
      "name": { "en": ["Made in century"] }
    },
    {
      "id": "https://example.org/v1/collections/objects/facets/subjects",
      "type": "FacetCollection",
      "name": { "en": ["Subject"] }
    },
    {
      "id": "https://example.org/v1/collections/objects/facets/collections",
      "type": "FacetCollection",
      "name": { "en": ["Part of collection"] }
    }
  ],
  "belongsTo": {
    "id": "https://example.org/v1/collections/objects",
    "type": "CuratedCollection",
    "name": { "en": ["Objects"] }
  }
}
```

## Endpoint: Retrieve a facet collection

The endpoint retrieves a facet collection. The integration layer _MUST_ implement this endpoint for every facet collection.

### HTTP request

`GET /{version}/{collection-path}/facets/{facet}`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                               |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                    |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/3333`. |
| `facet`           | string     | 1           | The path identifier of the facet collection. Example: `creators` or `5555`.               |

### Query parameters

| Name      | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `q`       | string     | 0 or 1      | A keyword query for filtering the facet items by their value. `q` is a plain string and is not tied to a language. If `q` is empty, the integration layer _MUST_ treat it as unset and apply no keyword filter. The integration layer defines the minimum and maximum length of a non-empty query, which languages it matches, and how it matches them. Matching may depend on the response language — the same `q` can select different facet items in different response languages. See [Items in different languages](resources.md#items).                                                     |
| `limit`   | number     | 0 or 1      | The maximum number of facet items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value.                                                                                                                                                                                                                                                                                                                                    |
| `sortby`  | string     | 0 or 1      | The sorting order of the facet items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), such as `count` or `value`, optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the facet items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. |
| `search`  | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search) of this facet collection. It filters and sorts the facet items. Mutually exclusive with `q`, `limit` and `sortby`.                                                                                                                                                                                                                                                                                                                                                                                            |
| `context` | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search) of the context collection. It selects the items on which the facet items are based. See the [search context](#search-context).                                                                                                                                                                                                                                                                                                                                                                                |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                      | Value type                       | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | -------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`                | string                           | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                                                                                                                                                 |
| `id`                      | string                           | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `type`                    | string                           | 1           | The type of the collection. It _MUST_ be `FacetCollection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                             |
| `name`                    | Language map                     | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `dimension`               | string                           | 1           | The queryable of the context collection that this facet collection groups by. It _MUST_ be a property that the context collection's [Queryables resource](queryables-sortables.md#queryables) declares.                                                                                                                                                                                                                                                     |
| `totalItems`              | number                           | 0 or 1      | The exact total number of facet items in the collection. Not set if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                                                                                                                                                                                                                                                                                              |
| `estimatedTotalItems`     | number                           | 0 or 1      | An estimate of the total number of facet items in the collection. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `totalItems`.                                                                                                                                                                                                                                                                     |
| `items`                   | array                            | 0 or 1      | A list of the facet items in the collection. Not set if the collection is divided into [pages](resources.md#page); the items of the first page are in `first`.                                                                                                                                                                                                                                                                                              |
| `items[*]`                | FacetItem                        | 1           | A facet item.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `items[*].type`           | string                           | 1           | The type of the facet item. It _MUST_ be `FacetItem`.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `items[*].count`          | number                           | 1           | The number of occurrences of the value. If the value is a `FacetValue`, the count covers all resources that the integration layer grouped into it.                                                                                                                                                                                                                                                                                                          |
| `items[*].value`          | Entity, Collection or FacetValue | 1           | The value of the facet item: an [Entity](entities.md), a [Collection](resources.md#collection) or a `FacetValue` that groups several resources. If an `Entity`: the integration layer _MAY_ embed properties from the Entity's [entity vocabulary](vocabularies.md#entity-vocabulary) in addition to `id`, `type` and `name` when its presentation layers need them.                                                                                        |
| `items[*].value.type`     | string or array                  | 1           | The type of the value of the facet item. For an `Entity`, it _MUST_ be an array of strings. For a [Collection](resources.md#collection) or a `FacetValue`, it _MUST_ be a string. See [Facet items](#facet-items).                                                                                                                                                                                                                                          |
| `items[*].value.@context` | string                           | 0 or 1      | The JSON-LD context of the entity vocabulary of the value. Set only if the value is an Entity.                                                                                                                                                                                                                                                                                                                                                              |
| `items[*].value.id`       | string                           | 0 or 1      | The identifier of the value. Not set if the value is a `FacetValue`; a facet value has no identity.                                                                                                                                                                                                                                                                                                                                                         |
| `items[*].value.name`     | Language map                     | 1           | The name of the value.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `items[*].value.value`    | boolean                          | 0 or 1      | The boolean value. Set only if the value is a `FacetBooleanValue`.                                                                                                                                                                                                                                                                                                                                                                                          |
| `items[*].value.min`      | string or number                 | 0 or 1      | The lower bound of the range: a date for a `FacetDateRangeValue` or a number for a `FacetNumberRangeValue`. Set only if the value is a `FacetRangeValue`. Not set if there is no lower bound.                                                                                                                                                                                                                                                               |
| `items[*].value.max`      | string or number                 | 0 or 1      | The upper bound of the range: a date for a `FacetDateRangeValue` or a number for a `FacetNumberRangeValue`. Set only if the value is a `FacetRangeValue`. Not set if there is no upper bound.                                                                                                                                                                                                                                                               |
| `pageUriTemplate`         | string                           | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the collection is divided into pages that can be addressed by number. See [Pagination](resources.md#pagination).                                                                                                                                                                                                |
| `first`                   | FacetPage                        | 0 or 1      | The first page in the collection, including its items and references to other pages. It has the properties of a [FacetPage](#endpoint-retrieve-a-page-in-a-facet-collection), except `partOf`. Not set if the collection is empty or if it is not divided into pages.                                                                                                                                                                                       |
| `first.id`                | string                           | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `first.type`              | string                           | 1           | The type of the first page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                 |
| `first.name`              | Language map                     | 0 or 1      | The name of the first page, if the integration layer provides one.                                                                                                                                                                                                                                                                                                                                                                                          |
| `first.items`             | array                            | 1           | The items of the first page. A first page always has at least one item.                                                                                                                                                                                                                                                                                                                                                                                     |
| `first.items[*]`          | FacetItem                        | 1           | A facet item. It has the same properties as `items[*]` of a [FacetPage](#endpoint-retrieve-a-page-in-a-facet-collection).                                                                                                                                                                                                                                                                                                                                   |
| `first.next`              | FacetPage                        | 0 or 1      | The page after the first page. Not set if there is no next page.                                                                                                                                                                                                                                                                                                                                                                                            |
| `first.next.id`           | string                           | 1           | The identifier of the next page.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `first.next.type`         | string                           | 1           | The type of the next page. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                    |
| `last`                    | FacetPage                        | 0 or 1      | The last page in the collection. Not set if the collection is empty, if the last page is the same as the first page, if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)), or if the collection is not divided into [pages](resources.md#page).                                                                                                                                            |
| `last.id`                 | string                           | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `last.type`               | string                           | 1           | The type of the last page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                  |
| `partOf`                  | array                            | 1           | The collection that lists the facet collections of the context collection, including this one. A facet collection is always part of exactly one such list; this array therefore contains one entry. See the response body of endpoint [Retrieve the facet collections of a collection](#endpoint-retrieve-the-facet-collections-of-a-collection).                                                                                                           |
| `partOf[*]`               | Collection                       | 1           | The collection that lists the facet collections of the context collection.                                                                                                                                                                                                                                                                                                                                                                                  |
| `partOf[*].id`            | string                           | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `partOf[*].type`          | string                           | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                  |
| `partOf[*].name`          | Language map                     | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `suggestions`             | Collection                       | 0 or 1      | The list of this facet collection's suggestion collections. It _MUST_ be omitted if the facet collection does not offer suggestions. See [Suggestions](suggestions.md).                                                                                                                                                                                                                                                                                     |
| `suggestions.id`          | string                           | 1           | The identifier of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `suggestions.type`        | string                           | 1           | The type of the list. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                                        |
| `suggestions.name`        | Language map                     | 1           | The name of the list.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `links`                   | array                            | 0 or 1      | Links to related resources that are not part of the data model. The integration layer _MUST_ include a link to the [Queryables](queryables-sortables.md#queryables) resource if the collection advertises the `advanced-search` capability, and to the [Sortables](queryables-sortables.md#sortables) resource if the collection supports sorting its items by properties. It _MUST_ omit `links` if it includes no links. See [Links](resources.md#links). |
| `links[*]`                | object                           | 1           | A link object.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `links[*].href`           | string                           | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `links[*].rel`            | string                           | 1           | The URI of the link relation type. For a link to a Queryables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/queryables`. For a link to a Sortables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/sortables`.                                                                                                                                                                                                |
| `links[*].type`           | string                           | 0 or 1      | The media type of the linked resource. If it is set for a link to a Queryables or Sortables resource, its value _MUST_ be `application/schema+json`.                                                                                                                                                                                                                                                                                                        |
| `links[*].title`          | string                           | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it.                                                                                                                                                                                                                                                                                          |
| `capabilities`            | array                            | 0 or 1      | The URIs of the capabilities the integration layer implements for this collection. It _MUST_ be omitted if the collection supports no capabilities. See [Capability discovery](resources.md#capability-discovery).                                                                                                                                                                                                                                          |

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects/facets/centuries
Host: example.org
```

The request indicates that the integration layer should return a facet collection (`centuries`) of a curated collection (`objects`).

An example of the response body of the integration layer if the facet collection lists date ranges as its `items`:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/centuries",
  "type": "FacetCollection",
  "name": { "en": ["Made in century"] },
  "dimension": "dateCreated",
  "totalItems": 3,
  "items": [
    {
      "type": "FacetItem",
      "count": 41,
      "value": {
        "type": "FacetDateRangeValue",
        "name": { "en": ["17th century"] },
        "min": "1601-01-01",
        "max": "1701-01-01"
      }
    },
    {
      "type": "FacetItem",
      "count": 27,
      "value": {
        "type": "FacetDateRangeValue",
        "name": { "en": ["18th century"] },
        "min": "1701-01-01",
        "max": "1801-01-01"
      }
    },
    {
      "type": "FacetItem",
      "count": 12,
      "value": {
        "type": "FacetDateRangeValue",
        "name": { "en": ["19th century"] },
        "min": "1801-01-01",
        "max": "1901-01-01"
      }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/facets",
      "type": "Collection",
      "name": { "en": ["Facets"] }
    }
  ]
}
```

An example request from a presentation layer:

```http
GET /v1/collections/objects/facets/creators
Host: example.org
```

The request indicates that the integration layer should return a facet collection (`creators`) of a curated collection (`objects`).

An example of the response body of the integration layer if the facet collection is not divided into pages and lists entities as its `items`:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/creators",
  "type": "FacetCollection",
  "name": { "en": ["Creator"] },
  "dimension": "creator",
  "totalItems": 3,
  "items": [
    {
      "type": "FacetItem",
      "count": 12,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/1234",
        "type": ["Person"],
        "name": { "en": ["Arno Haag"] }
        // Optionally: other properties...
      }
    },
    {
      "type": "FacetItem",
      "count": 10,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/5678",
        "type": ["Person"],
        "name": { "en": ["Arno Haag"] }
        // Optionally: other properties...
      }
    },
    {
      "type": "FacetItem",
      "count": 8,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/9012",
        "type": ["Person"],
        "name": { "en": ["Hans de Haan"] }
        // Optionally: other properties...
      }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/facets",
      "type": "Collection",
      "name": { "en": ["Facets"] }
    }
  ]
}
```

An example of the response body of the integration layer for the request above, if the facet collection lists `FacetValue`s as its `items`:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/creators",
  "type": "FacetCollection",
  "name": { "en": ["Creator"] },
  "dimension": "creator",
  "totalItems": 2,
  "items": [
    {
      "type": "FacetItem",
      "count": 22,
      "value": {
        "type": "FacetValue",
        "name": { "en": ["Arno Haag"] }
      }
    },
    {
      "type": "FacetItem",
      "count": 8,
      "value": {
        "type": "FacetValue",
        "name": { "en": ["Hans de Haan"] }
      }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/facets",
      "type": "Collection",
      "name": { "en": ["Facets"] }
    }
  ]
}
```

An example of the response body of the integration layer for the request above, if the facet collection is divided into pages:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/creators",
  "type": "FacetCollection",
  "name": { "en": ["Creator"] },
  "dimension": "creator",
  "totalItems": 195,
  "pageUriTemplate": "https://example.org/v1/collections/objects/facets/creators{?page}",
  "first": {
    "id": "https://example.org/v1/collections/objects/facets/creators?page=1",
    "type": "FacetPage",
    "items": [
      {
        "type": "FacetItem",
        "count": 12,
        "value": {
          "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
          "id": "https://example.org/v1/entities/1234",
          "type": ["Person"],
          "name": { "en": ["Arno Haag"] }
          // Optionally: other properties...
        }
      },
      {
        "type": "FacetItem",
        "count": 10,
        "value": {
          "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
          "id": "https://example.org/v1/entities/5678",
          "type": ["Person"],
          "name": { "en": ["Arno Haag"] }
          // Optionally: other properties...
        }
      }
      // Other items...
    ],
    "next": {
      "id": "https://example.org/v1/collections/objects/facets/creators?page=2",
      "type": "FacetPage"
    }
  },
  "last": {
    "id": "https://example.org/v1/collections/objects/facets/creators?page=20",
    "type": "FacetPage"
  },
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/facets",
      "type": "Collection",
      "name": { "en": ["Facets"] }
    }
  ]
}
```

The response indicates that this facet collection has 195 facet items, spread over 20 pages, and that its pages can be addressed by number. It includes the first page in `first`, with its items and a reference to the next page.

Another example request from a presentation layer:

```http
GET /v1/collections/objects/facets/collections
Host: example.org
```

The request indicates that the integration layer should return a facet collection (`collections`) of a curated collection (`objects`).

An example of the response body of the integration layer if the facet collection lists collections as its `items`:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/collections",
  "type": "FacetCollection",
  "name": { "en": ["Part of collection"] },
  "dimension": "partOf",
  "totalItems": 2,
  "items": [
    {
      "type": "FacetItem",
      "count": 80,
      "value": {
        "id": "https://example.org/v1/collections/masterpieces",
        "type": "CuratedCollection",
        "name": { "en": ["Masterpieces"] }
      }
    },
    {
      "type": "FacetItem",
      "count": 34,
      "value": {
        "id": "https://example.org/v1/collections/great-for-kids",
        "type": "CuratedCollection",
        "name": { "en": ["Great for kids"] }
      }
    }
  ],
  "partOf": [
    {
      "id": "https://example.org/v1/collections/objects/facets",
      "type": "Collection",
      "name": { "en": ["Facets"] }
    }
  ]
}
```

The response indicates that a user can narrow the search down to the resources in one of the collections.

## Endpoint: Retrieve a page in a facet collection

The endpoint retrieves a page in a facet collection. The integration layer _MUST_ implement this endpoint for every facet collection it divides into [pages](resources.md#page).

### HTTP request

`GET /{version}/{collection-path}/facets/{facet}?page={page}`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                               |
| ----------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                                    |
| `collection-path` | string     | 1           | The path of the context collection. Example: `collections/objects` or `collections/3333`. |
| `facet`           | string     | 1           | The path identifier of the facet collection. Example: `creators` or `5555`.               |

### Query parameters

| Name      | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`    | string     | 1           | The page to retrieve. If the collection has a [`pageUriTemplate`](resources.md#collection), the value is a page number. Otherwise it is a cursor that the integration layer returned in a page URI. See [Pagination](resources.md#page-navigation-and-cursor-navigation).                                                                                                                                                                                                                                                                                                                         |
| `q`       | string     | 0 or 1      | A keyword query for filtering the facet items by their value. `q` is a plain string and is not tied to a language. If `q` is empty, the integration layer _MUST_ treat it as unset and apply no keyword filter. The integration layer defines the minimum and maximum length of a non-empty query, which languages it matches, and how it matches them. Matching may depend on the response language — the same `q` can select different facet items in different response languages. See [Items in different languages](resources.md#items).                                                     |
| `limit`   | number     | 0 or 1      | The maximum number of facet items to retrieve. The value _MUST_ be at least 1. The integration layer defines the default (e.g. 10) and maximum (e.g. 100). If the value is larger than the maximum, the integration layer _MUST_ use the maximum as the value.                                                                                                                                                                                                                                                                                                                                    |
| `sortby`  | string     | 0 or 1      | The sorting order of the facet items: a comma-separated list of sort criteria, in priority order. Each criterion is a property declared in the collection's [Sortables resource](queryables-sortables.md#sortables), such as `count` or `value`, optionally preceded by `-` for descending or `+` for ascending. Without a prefix, the sort is ascending. If `sortby` is not set, the facet items are returned in the default sorting order defined by the integration layer. If `sortby` is empty or contains an empty criterion, the integration layer _MUST_ respond with a `400` status code. |
| `search`  | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search) of this facet collection. It filters and sorts the facet items. Mutually exclusive with `q`, `limit` and `sortby`.                                                                                                                                                                                                                                                                                                                                                                                            |
| `context` | string     | 0 or 1      | An identifier for an [advanced search](advanced-search.md#endpoint-advanced-search) of the context collection. It selects the items on which the facet items are based. See the [search context](#search-context).                                                                                                                                                                                                                                                                                                                                                                                |

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the following properties:

| Name                         | Value type                       | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@context`                   | string                           | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                                                                                                                                                                                                                          |
| `id`                         | string                           | 1           | The identifier of the current page.                                                                                                                                                                                                                                                                                                                                  |
| `type`                       | string                           | 1           | The type of the page. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                                                  |
| `name`                       | Language map                     | 0 or 1      | The name of the page, if the integration layer provides one.                                                                                                                                                                                                                                                                                                         |
| `items`                      | array                            | 1           | A list of facet items.                                                                                                                                                                                                                                                                                                                                               |
| `items[*]`                   | FacetItem                        | 1           | A facet item.                                                                                                                                                                                                                                                                                                                                                        |
| `items[*].type`              | string                           | 1           | The type of the facet item. It _MUST_ be `FacetItem`.                                                                                                                                                                                                                                                                                                                |
| `items[*].count`             | number                           | 1           | The number of occurrences of the value. If the value is a `FacetValue`, the count covers all resources that the integration layer grouped into it.                                                                                                                                                                                                                   |
| `items[*].value`             | Entity, Collection or FacetValue | 1           | The value of the facet item: an [Entity](entities.md), a [Collection](resources.md#collection) or a `FacetValue` that groups several resources. If an `Entity`: the integration layer _MAY_ embed properties from the Entity's [entity vocabulary](vocabularies.md#entity-vocabulary) in addition to `id`, `type` and `name` when its presentation layers need them. |
| `items[*].value.type`        | string or array                  | 1           | The type of the value of the facet item. For an `Entity`, it _MUST_ be an array of strings. For a [Collection](resources.md#collection) or a `FacetValue`, it _MUST_ be a string. See [Facet items](#facet-items).                                                                                                                                                   |
| `items[*].value.@context`    | string                           | 0 or 1      | The JSON-LD context of the entity vocabulary of the value. Set only if the value is an Entity.                                                                                                                                                                                                                                                                       |
| `items[*].value.id`          | string                           | 0 or 1      | The identifier of the value. Not set if the value is a `FacetValue`; a facet value has no identity.                                                                                                                                                                                                                                                                  |
| `items[*].value.name`        | Language map                     | 1           | The name of the value.                                                                                                                                                                                                                                                                                                                                               |
| `items[*].value.value`       | boolean                          | 0 or 1      | The boolean value. Set only if the value is a `FacetBooleanValue`.                                                                                                                                                                                                                                                                                                   |
| `items[*].value.min`         | string or number                 | 0 or 1      | The lower bound of the range: a date for a `FacetDateRangeValue` or a number for a `FacetNumberRangeValue`. Set only if the value is a `FacetRangeValue`. Not set if there is no lower bound.                                                                                                                                                                        |
| `items[*].value.max`         | string or number                 | 0 or 1      | The upper bound of the range: a date for a `FacetDateRangeValue` or a number for a `FacetNumberRangeValue`. Set only if the value is a `FacetRangeValue`. Not set if there is no upper bound.                                                                                                                                                                        |
| `prev`                       | FacetPage                        | 0 or 1      | The previous page in the collection. Not set if there is no previous page.                                                                                                                                                                                                                                                                                           |
| `prev.id`                    | string                           | 1           | The identifier of the previous page in the collection.                                                                                                                                                                                                                                                                                                               |
| `prev.type`                  | string                           | 1           | The type of the previous page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                       |
| `next`                       | FacetPage                        | 0 or 1      | The next page in the collection. Not set if there is no next page.                                                                                                                                                                                                                                                                                                   |
| `next.id`                    | string                           | 1           | The identifier of the next page in the collection.                                                                                                                                                                                                                                                                                                                   |
| `next.type`                  | string                           | 1           | The type of the next page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                           |
| `partOf`                     | FacetCollection                  | 0 or 1      | The collection to which the items contained by the page belong. It _MUST_ be set unless the page is embedded in the `first` property of its collection: the collection that contains it is the collection it belongs to.                                                                                                                                             |
| `partOf.id`                  | string                           | 1           | The identifier of the facet collection.                                                                                                                                                                                                                                                                                                                              |
| `partOf.type`                | string                           | 1           | The type of the facet collection. It _MUST_ be `FacetCollection` or a specialisation.                                                                                                                                                                                                                                                                                |
| `partOf.name`                | Language map                     | 1           | The name of the facet collection.                                                                                                                                                                                                                                                                                                                                    |
| `partOf.totalItems`          | number                           | 0 or 1      | The exact total number of items in the facet collection. Not set if the exact total is too costly to calculate. Mutually exclusive with `partOf.estimatedTotalItems`.                                                                                                                                                                                                |
| `partOf.estimatedTotalItems` | number                           | 0 or 1      | An estimate of the total number of items in the facet collection. It can be higher or lower than the real total. Not set if there is no estimate. Mutually exclusive with `partOf.totalItems`.                                                                                                                                                                       |
| `partOf.pageUriTemplate`     | string                           | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the pages can be addressed by number. See [Pagination](resources.md#pagination).                                                                                                                                         |
| `partOf.first`               | FacetPage                        | 1           | The first page in the collection.                                                                                                                                                                                                                                                                                                                                    |
| `partOf.first.id`            | string                           | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                                                  |
| `partOf.first.type`          | string                           | 1           | The type of the first page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                          |
| `partOf.last`                | FacetPage                        | 0 or 1      | The last page in the collection. Not set if the last page is the same as the first page, or if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)).                                                                                                                                                   |
| `partOf.last.id`             | string                           | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                                                   |
| `partOf.last.type`           | string                           | 1           | The type of the last page in the collection. It _MUST_ be `FacetPage` or a specialisation.                                                                                                                                                                                                                                                                           |

### Example

An example request from a presentation layer:

```http
GET /v1/collections/objects/facets/creators?page=3
Host: example.org
```

The request indicates that the integration layer should return page 3 in a facet collection (`creators`) of a curated collection (`objects`).

An example of the response body of the integration layer:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects/facets/creators?page=3",
  "type": "FacetPage",
  "name": { "en": ["Creator"] },
  "items": [
    {
      "type": "FacetItem",
      "count": 12,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/1234",
        "type": ["Person"],
        "name": { "en": ["Arno Haag"] }
        // Optionally: other properties...
      }
    },
    {
      "type": "FacetItem",
      "count": 8,
      "value": {
        "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
        "id": "https://example.org/v1/entities/9012",
        "type": ["Person"],
        "name": { "en": ["Hans de Haan"] }
        // Optionally: other properties...
      }
    }
    // Other items...
  ],
  "prev": {
    "id": "https://example.org/v1/collections/objects/facets/creators?page=2",
    "type": "FacetPage"
  },
  "next": {
    "id": "https://example.org/v1/collections/objects/facets/creators?page=4",
    "type": "FacetPage"
  },
  "partOf": {
    "id": "https://example.org/v1/collections/objects/facets/creators",
    "type": "FacetCollection",
    "name": { "en": ["Creator"] },
    "totalItems": 195,
    "pageUriTemplate": "https://example.org/v1/collections/objects/facets/creators{?page}",
    "first": {
      "id": "https://example.org/v1/collections/objects/facets/creators?page=1",
      "type": "FacetPage"
    },
    "last": {
      "id": "https://example.org/v1/collections/objects/facets/creators?page=20",
      "type": "FacetPage"
    }
  }
}
```

The response indicates that this page contains facet items (`items`), is related to a previous page (`prev`) and a next page (`next`) and its items are part of a facet collection (`partOf`). The `partOf` refers to the first page of the facet collection and, because the integration layer knows it, to the last page.

## Anatomy of retrieving facets

Retrieving facets works in a few steps. A presentation layer first discovers which facet collections the context collection offers, then retrieves each facet collection that it wants to show.

1. **Discover facets.** The context collection sets its [`facets` property](resources.md#collection) if it offers facets. The property points to the collection's list of facet collections.
2. **Retrieve the facet collections.** A presentation layer requests the context collection's list of [facet collections](#endpoint-retrieve-the-facet-collections-of-a-collection).
3. **Retrieve the facet collections to show.** A presentation layer requests each facet collection that it wants to display from its own endpoint, such as `creators` and `centuries`. It passes the search identifier in `context` if the facets must cover a search. Each request can limit the number of facet items with `limit` and order them with `sortby`. If the presentation layer wants to sort the facet items, it requests the [Sortables resource](queryables-sortables.md#sortables) of the facet collection to learn which properties are sortable. Different facet collections are independent: the presentation layer can retrieve them in parallel. Within a facet collection that is sorted, the Sortables request comes before the request for its facet items.
4. **Retrieve further facet items (optional).** If a facet collection is divided into pages, its response includes the first page in `first`. A presentation layer follows a page URI such as `first.next.id`, or expands the [`pageUriTemplate`](resources.md#collection), to retrieve more facet items.
5. **Search within a facet collection (optional).** The `q`, `limit` and `sortby` parameters filter and order the facet items themselves, independent of the search context.

The `facets` property, the list of facet collections and, if needed, the Sortables resources are discovery, not part of the retrieval itself. They change only when the collection changes. A presentation layer can retrieve them once, cache them and reuse them; the [caching](rules.md#caching) headers of the responses determine for how long.

The following sequence diagram shows the requests for this example, where the presentation layer sorts the facet items:

```mermaid
sequenceDiagram
    participant PL as Presentation layer
    participant IL as Integration layer

    Note over PL,IL: 1. Discover facets
    PL->>IL: GET /v1/collections/objects
    IL-->>PL: Collection with the `facets` property

    Note over PL,IL: 2. Retrieve the facet collections
    PL->>IL: GET /v1/collections/objects/facets
    IL-->>PL: List of facet collections

    Note over PL,IL: 3. Retrieve the facets to show (optionally in parallel)
    par
        PL->>IL: GET /v1/collections/objects/facets/creators/sortables
        IL-->>PL: JSON Schema with the sortable properties
        PL->>IL: GET /v1/collections/objects/facets/creators?context=abc&limit=10&sortby=-count
        IL-->>PL: `Creator` facet with its first page
    and
        PL->>IL: GET /v1/collections/objects/facets/centuries/sortables
        IL-->>PL: JSON Schema with the sortable properties
        PL->>IL: GET /v1/collections/objects/facets/centuries?context=abc&limit=5&sortby=-count
        IL-->>PL: `Made in century` facet with its first page
    end

    Note over PL,IL: 4. Retrieve further facet items (optional)
    PL->>IL: GET /v1/collections/objects/facets/creators?context=abc&page=2
    IL-->>PL: Page 2 of the `Creator` facet

    Note over PL,IL: 5. Search within a facet collection (optional)
    PL->>IL: GET /v1/collections/objects/facets/creators?context=abc&q=rembrandt
    IL-->>PL: `Creator` facet filtered by the keyword
```
