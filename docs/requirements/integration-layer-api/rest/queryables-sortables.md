---
slug: /integration-layer-api/rest/queryables-sortables
sidebar_position: 11
---

# Queryables and sortables

## Introduction

Integration layers have different needs for filtering and sorting the heritage information in their collections, depending on their goal and the information they hold. The specification leaves the choice of filtering and sorting rules to each integration layer and defines how a presentation layer can discover which rules a particular integration layer supports. A collection can expose two resources for that:

- The [Queryables resource](#queryables) lists the properties that a filter may use.
- The [Sortables resource](#sortables) lists the properties that may be used to sort the items.

Queryables and sortables are independent: a collection may support a different set of properties for filtering than for sorting. A property may be sortable but not filterable, or filterable but not sortable.

## Queryables

A Queryables resource describes the properties of a collection that a [filter](advanced-search.md#filters) may refer to. It is a machine-readable list of property names and their data types. With it, a presentation layer can build a filter without guessing which properties exist.

The resource uses the definition, media type, response shape and link relation type from the [Queryables requirements class](https://docs.ogc.org/is/19-079r2/19-079r2.html) of the Open Geospatial Consortium (OGC).

## Sortables

A Sortables resource describes the properties of a collection that its items may be sorted on. It is a machine-readable list of property names and their data types. With it, a presentation layer can build a sort order without guessing which properties can be sorted.

The resource uses the definition, media type, response shape and link relation type from the [Sortables requirements class](https://docs.ogc.org/is/23-058r2/23-058r2.html#rc_sortables) of the Open Geospatial Consortium (OGC).

The `sortby` parameter and its syntax follow the [Sorting requirements class](https://docs.ogc.org/DRAFTS/24-030.html) of the _OGC API - Features - Part 8: Sorting draft_. See endpoints such as [simple search](simple-search.md) and [advanced search](advanced-search.md).

## Languages

Queryables and Sortables resources contain human-readable literals that help developers of presentation layers understand the properties, for example the `title` and `description` of the resource and its properties. The integration layer _MUST_ return the resources in a fixed language used by the developers of the presentation layers it serves, such as English or Dutch. They are not subject to [language negotiation](rules.md#languages). The `Content-Language` header indicates in which language the literals are written.

A presentation layer may also display `title` and `description` to end users, but it cannot assume that they are present or in the language of its users. It is responsible for providing its own translations and fallback when needed.

## Endpoint: Retrieve the queryables of a collection

The endpoint returns the [Queryables resource](#queryables) of a collection: a JSON Schema document that lists the properties a filter may use. A presentation layer requests it before it builds a filter. It can cache the response according to its [caching headers](rules.md#caching) and reuse it for later requests. The integration layer _MUST_ implement this endpoint for every collection that links to it with a `http://www.opengis.net/def/rel/ogc/1.0/queryables` link in its [`links` property](resources.md#links). Conversely, a collection that implements this endpoint _MUST_ include that link in its `links` property.

### HTTP request

`GET /{version}/{collection-path}/queryables`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                       |
| ----------------- | ---------- | ----------- | --------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                            |
| `collection-path` | string     | 1           | The path of the collection. Example: `collections/objects` or `collections/3333`. |

### Query parameters

None.

### Request headers

None.

### Request body

None.

### Response headers

| Name               | Value type | Cardinality | Description                                                                         |
| ------------------ | ---------- | ----------- | ----------------------------------------------------------------------------------- |
| `Content-Type`     | string     | 1           | The media type of the response body. Its value _MUST_ be `application/schema+json`. |
| `Content-Language` | string     | 1           | The language of the literals, e.g. `en`.                                            |

### Response body

The integration layer _MUST_ return a [JSON Schema](https://json-schema.org/draft/2020-12) document as the body. It describes one object: the properties of the items in the collection that a filter may use. The following requirements apply:

| Name                       | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------- | ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$schema`                  | string     | 1           | The URI of the JSON Schema dialect that the resource uses. It _MUST_ be `https://json-schema.org/draft/2020-12/schema`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `$id`                      | string     | 1           | The URI that identifies the schema resource. It _MUST_ be the URI of the Queryables resource, without query parameters.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `type`                     | string     | 1           | The type of the schema. It _MUST_ be `object`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `title`                    | string     | 0 or 1      | The title of the resource. It _SHOULD_ be a short label that identifies the resource.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `description`              | string     | 0 or 1      | The description of the resource. It _SHOULD_ explain what the resource represents.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `properties`               | object     | 1           | The queryable properties of the collection. It _MUST_ contain one entry for every property that a filter may use. The key of an entry is the property name that a presentation layer puts in a [Common Query Language (CQL2)](https://docs.ogc.org/is/21-065r2/21-065r2.html) `property` reference. A property name is an opaque reference. The integration layer decides how it maps to its data model. That matters for nested data: CQL2 has no syntax for a path into a nested object; a dot in a property name is part of the name, not a traversal. Every filterable value needs its own name. For example, an entity can have a nested `creator.name` property. The integration layer can declare a queryable `creatorName` for that nested value, next to a queryable for the entity's top-level `name`. |
| `properties.*`             | object     | 1           | The schema of a property that a filter may use.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `properties.*.title`       | string     | 0 or 1      | The title of a property. It _SHOULD_ be a short label that identifies the property.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `properties.*.description` | string     | 0 or 1      | The description of a property. It _SHOULD_ explain what the property represents.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `properties.*.type`        | string     | 0 or 1      | The data type of the property. A property _MUST_ have a `type`, such as `string`, `number`, `integer`, `boolean` or `array`, with `items` for an array. A property _MAY_ add constraints, such as `enum`, `minimum` or `maximum`. A geolocation property _MUST NOT_ have a `type` or `$ref`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `properties.*.format`      | string     | 0 or 1      | The format of the property. A date or date-time property _MUST_ have `type` `string` and `format` `date` or `date-time`. A geolocation property _MUST_ have a `format` that starts with `geometry-`, such as `geometry-point` or `geometry-polygon`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `additionalProperties`     | boolean    | 0 or 1      | Determines what happens with a property that is not declared. If it is `false`, the integration layer _MUST_ respond with a `400` status code when a filter uses another property. If it is `true` or omitted, another property is allowed and evaluates to `null` when the item has no such value.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

### Example

Example of the response body of the Queryables resource of a collection of heritage objects:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://example.org/v1/collections/objects/queryables",
  "type": "object",
  "title": "Heritage objects",
  "description": "The properties of heritage objects that can be used in a filter",
  "properties": {
    "name": {
      "title": "Name",
      "description": "The name of the heritage object",
      "type": "string"
    },
    "dateCreated": {
      "title": "Date of creation",
      "description": "The date on which the object was created",
      "type": "string",
      "format": "date"
    },
    "hasImage": {
      "title": "Has image",
      "description": "Whether the object has an image",
      "type": "boolean"
    },
    "creator": {
      "title": "Creator",
      "description": "The identifiers of the creators of the object",
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "locationCreated": {
      "title": "Location of creation",
      "description": "The place where the object was created",
      "format": "geometry-point"
    }
  }
}
```

The response indicates that a filter on this collection may use five properties. `name` is a string, `dateCreated` is a date, `hasImage` is a boolean, `creator` is an array of identifiers and `locationCreated` is a point geometry.

## Endpoint: Retrieve the sortables of a collection

The endpoint returns the [Sortables resource](#sortables) of a collection: a JSON Schema document that lists the properties the items may be sorted on. A presentation layer requests it before it builds a sort order. It can cache the response according to its [caching headers](rules.md#caching) and reuse it for later requests. The integration layer _MUST_ implement this endpoint for every collection that links to it with a `http://www.opengis.net/def/rel/ogc/1.0/sortables` link in its [`links` property](resources.md#links). Conversely, a collection that implements this endpoint _MUST_ include that link in its `links` property.

### HTTP request

`GET /{version}/{collection-path}/sortables`

### Path parameters

| Name              | Value type | Cardinality | Description                                                                       |
| ----------------- | ---------- | ----------- | --------------------------------------------------------------------------------- |
| `version`         | string     | 1           | The version of the API. Example: `v1`.                                            |
| `collection-path` | string     | 1           | The path of the collection. Example: `collections/objects` or `collections/3333`. |

### Query parameters

None.

### Request headers

None.

### Request body

None.

### Response headers

| Name               | Value type | Cardinality | Description                                                                         |
| ------------------ | ---------- | ----------- | ----------------------------------------------------------------------------------- |
| `Content-Type`     | string     | 1           | The media type of the response body. Its value _MUST_ be `application/schema+json`. |
| `Content-Language` | string     | 1           | The language of the literals, e.g. `en`.                                            |

### Response body

The integration layer _MUST_ return a [JSON Schema](https://json-schema.org/draft/2020-12) document as the body. It describes one object: the properties of the items in the collection that may be used to sort those items. The following requirements apply:

| Name                       | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------- | ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$schema`                  | string     | 1           | The URI of the JSON Schema dialect that the resource uses. It _MUST_ be `https://json-schema.org/draft/2020-12/schema`.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `$id`                      | string     | 1           | The URI that identifies the schema resource. It _MUST_ be the URI of the Sortables resource, without query parameters.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `type`                     | string     | 1           | The type of the schema. It _MUST_ be `object`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `title`                    | string     | 0 or 1      | The title of the resource. It _SHOULD_ be a short label that identifies the resource.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `description`              | string     | 0 or 1      | The description of the resource. It _SHOULD_ explain what the resource represents.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `properties`               | object     | 1           | The sortable properties of the collection. It _MUST_ contain one entry for every property that may be used to sort the items. The key of an entry is the property name that a presentation layer uses in `sortby`. An integration layer may declare properties as sortable that are not properties of the collection's items. For example, the integration layer can declare `count` and `value` as sortable for a [facet collection](facets.md), and `relevance` and `value` for a [suggestion collection](suggestions.md). |
| `properties.*`             | object     | 1           | The schema of a property that may be used to sort the items. A property _MUST NOT_ be a geolocation property.                                                                                                                                                                                                                                                                                                                                                                                                                |
| `properties.*.title`       | string     | 0 or 1      | The title of a property. It _SHOULD_ be a short label that identifies the property.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `properties.*.description` | string     | 0 or 1      | The description of a property. It _SHOULD_ explain what the property represents.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `properties.*.type`        | string     | 1           | The data type of the property. It _MUST_ be a scalar type: `string`, `number`, `integer` or `boolean`.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `properties.*.format`      | string     | 0 or 1      | The format of the property. A date or date-time property _MUST_ have `type` `string` and `format` `date` or `date-time`.                                                                                                                                                                                                                                                                                                                                                                                                     |
| `additionalProperties`     | boolean    | 0 or 1      | Determines what happens with a property that is not declared. If it is `false`, the integration layer _MUST_ respond with a `400` status code when a sort uses another property. If it is `true` or omitted, another property is allowed and evaluates to `null` when the item has no such value.                                                                                                                                                                                                                            |

### Example

Example of the response body of the Sortables resource of a collection of heritage objects:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://example.org/v1/collections/objects/sortables",
  "type": "object",
  "title": "Heritage objects",
  "description": "The properties of heritage objects that can be used to sort the items",
  "properties": {
    "name": {
      "title": "Name",
      "description": "The name of the heritage object",
      "type": "string"
    },
    "dateCreated": {
      "title": "Date of creation",
      "description": "The date on which the object was created",
      "type": "string",
      "format": "date"
    }
  },
  "additionalProperties": false
}
```

The response indicates that items of this collection may be sorted by `name` and `dateCreated`.
