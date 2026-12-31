---
slug: /integration-layer-api/rest/entities
sidebar_position: 5
---

# Entities

## Introduction

An entity is an identifiable 'thing' relevant to heritage. For example: 'The Night Watch' (a painting), 'Rembrandt' (a person), 'Amsterdam' (a place) and 'Brabantine Gothic' (a concept) are all entities.

Entities are what every integration layer is about. They are the heritage information that an integration layer exposes through its API. Presentation layers present this information to their users. Everything else the integration layer publishes — collections, facet values, keyword values — serves the entities: it organises, groups or finds them.

## Data model

An entity is a specialisation of a [Resource](resources.md#resource): it has an `id`, a `type` and a `name`. An entity is abstract: there is no entity whose type is `Entity`. Every entity has one of the concrete types that an integration layer defines, published as part of its [entity vocabulary](vocabularies.md).

The following class diagram visualises how entity types relate to a Resource and to each other. It shows two examples of the concrete types an integration layer can define, 'Heritage object' and 'Person':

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

class Entity["Entity"] {
  <<abstract>>
}

class HeritageObject["Heritage object"]

class Person["Person"]

Resource <|-- Entity : type
Entity <|-- HeritageObject : type
Entity <|-- Person : type
```

## Entity types

An entity can be of any type. An integration layer decides which types are relevant to its API and the presentation layers it serves.

For example, an integration layer that exposes information about:

- **all sorts of heritage objects** where the exact type does not matter, defines the generic entity type 'Heritage object';
- **books** and **cars** defines the specific entity types 'Book' and 'Car';
- **historical places** defines the specific entity types 'City', 'Town' and 'Hamlet';
- **datasets** with heritage information defines the specific entity types 'Dataset' and 'Distribution'.

The following table provides examples of common entity types:

| Entity type name | Description                                                                |
| ---------------- | -------------------------------------------------------------------------- |
| Heritage object  | A valued object, e.g. a building, painting, book or document.              |
| Person           | A human being.                                                             |
| Organisation     | An organised group of people.                                              |
| Place            | A spatial extent on the Earth's surface.                                   |
| Concept          | A unit of thought.                                                         |
| Event            | A thing that happened at a certain time and location.                      |
| Story            | An account of an event.                                                    |
| Dataset          | A collection of data, e.g. data about heritage objects.                    |
| Digital object   | A digital representation of an entity, e.g. an image of a heritage object. |

## Required entity information

An integration layer chooses the data model of its entities. It decides which entity types exist and which properties describe them, based on its goal and the presentation layers it serves. Whichever data model it chooses, the integration layer _MUST_ meet the following requirements when publishing the entities:

1. The integration layer _MUST_ publish information about the **data provider** of an entity, at least its URI and name. A presentation layer can then show where the information comes from.
1. The integration layer _MUST_ publish the **URI** of the entity of the data provider. A presentation layer can then show the URI to its users so that they can access the original information. It also allows a presentation layer to request the original information, in addition to the information that the integration layer provides.
1. The integration layer _MUST_ publish information about the **licence** of an entity, at least its URI and name, if provided by the data provider. A presentation layer can then show the conditions under which the information may be used.

The integration layer decides which properties in its data model express these requirements. The integration layer _MUST_ publish those choices in its [entity vocabulary](vocabularies.md).

## Recommended data models

:::note To do

Describe the recommended data models (e.g. for a heritage object, a person, a place) using Schema.org concepts.

:::

## Assigning identifiers to entities

Every entity has a URI. A presentation layer uses that URI to retrieve the entity: requesting it returns the entity via the [Retrieve an entity](#endpoint-retrieve-an-entity) endpoint. The URI is also the identifier of the entity: wherever the entity appears — for example, in the items of a collection or in the properties of another entity — the integration layer refers to it with this same URI.

The URI of an entity always has the form `/{version}/entities/{entity}`:

- `{version}` is the version of the API of the integration layer.
- `entities` is fixed. Every entity URI contains it.
- `{entity}` is the path identifier. It is variable. The integration layer determines it.

The `id` of an entity is its full URI, for example `https://example.org/v1/entities/1234`. The path identifier `{entity}` is the part after `/entities/`, for example `1234`. The requirements and examples in this section are about the path identifier.

The integration layer _MUST_ determine the `{entity}` in line with the following requirements and the [path identifier requirements](resources.md#path-identifiers):

1. The `{entity}` _MUST_ be unique: two different entities never have the same `{entity}`.
1. The `{entity}` _MUST_ be deterministic: when the integration layer processes the data of a data provider again, it must yield the same `{entity}`. The entity may have changed properties in between, but its source identifier — the identifier that the data provider assigned to it — stays the same: that is how the integration layer recognises the entity as the same one. The `{entity}` _MUST_ therefore be traceable to that source identifier. Otherwise a presentation layer cannot use the URI — for example, in the web address of a detail page, or when a user bookmarks, saves or favourites an entity.
1. The `{entity}` _MUST_ not change when the version of the API changes: `/v1/entities/{entity}` may become `/v2/entities/{entity}`, but the `{entity}` stays the same.

These requirements do not promise that an `{entity}` stays the same forever. An integration layer cannot guarantee that: it depends on the data provider.

### Source and derived entities

An entity that the integration layer publishes either represents a source entity as the data provider describes it, or it represents a different entity that the integration layer derives from source data, for example by enriching it or combining it with data from other sources.

If it publishes the source entity as it is, the source identifier can serve as the basis for `{entity}`. If it publishes a different entity, the source identifier identifies the data provider's original entity, not the published one. The integration layer then needs an identifier of its own.

### Choosing an approach

The integration layer _MAY_ choose any approach that satisfies the requirements of this section. The following approaches are examples of what an `{entity}` may look like and when each is suitable:

- The `{entity}` _is_ the **source identifier.** For example, the source identifier of 'The Night Watch' is `https://id.rijksmuseum.nl/200107928`. The URI of the entity is `https://example.org/v1/entities/https%3A%2F%2Fid.rijksmuseum.nl%2F200107928` (encoded so that it fits in a URI). This approach is suitable when the integration layer wants to make the source identifier visible in the URI and publishes entities as they are.
- The `{entity}` is a **hash of the source identifier**. For example, the hash of the source identifier of 'The Night Watch' is `874f078c5723abf6f0d86dffbbb827b6c82cd0a26ee6c7657519cbab830cef4d` (created with the [BLAKE3](<https://en.wikipedia.org/wiki/BLAKE_(hash_function)>) hashing algorithm). The URI of the entity is `https://example.org/v1/entities/874f078c5723abf6f0d86dffbbb827b6c82cd0a26ee6c7657519cbab830cef4d`. This approach is suitable when the source identifier is long or contains characters that are awkward in a URI.
- The `{entity}` is an **identifier generated by the integration layer**, traceable to the source identifier. For example, `{entity}` is a number (`1234`), a UUID (`01a259fd-acf5-767b-800e-2555f325e3a6`) or a Nano ID (`d8fe02e4`), assigned the first time the integration layer processes the entity and reused afterwards. The URI of the entity is `https://example.org/v1/entities/1234`. This approach is suitable when the integration layer wants short or opaque identifiers, does not want to expose the source identifier in the URI, or transforms the source data into a different entity. In every case, the integration layer stores the mapping from source identifier to generated `{entity}`.

## Why entity URIs have no type

REST developers may expect endpoints per entity type, such as `/v1/persons/{person}` for a person or `/v1/places/{place}` for a place. This specification does not define such endpoints. It keeps the entity type out of the URI for several reasons:

- **An entity may have more than one type.** For example, the same entity can be both a `Book` and an `Archival document`. There is no single type to use in the URI.
- **The type of an entity can change.** A data provider may reclassify an entity, or the integration layer may add a type. For example, an entity recorded as a `Place` may later be described as a `City`. If the type were in the URI, changing it would either change the entity's URI or leave the URI describing the entity incorrectly. Its URI must stay the same through such a change.
- **Every integration layer chooses its own entity types.** The specification does not define entity types. One integration layer may expose persons and places, while another exposes only works of art. It cannot define endpoints for types that each layer decides on its own.

The specification also does not define endpoints that list entities by type, such as `/v1/persons` or `/v1/places`. The same reasons apply as for entity URIs: an entity can have several types, its type can change, and each integration layer chooses its own entity types. Integration layers can group entities of a type in a [curated collection](collections.md), such as a 'Persons' collection.

### Internal storage and lookup

The URI does not contain the entity type. The integration layer therefore resolves `{entity}` to the right entity through its own storage and lookup strategy. It can choose from several strategies, for example:

- **Store all entities together.** Keep all entities in one table, one document collection or one search index, regardless of their type. The integration layer looks up `{entity}` directly. This is the simplest option when the number of entities is manageable and queries are simple.
- **Store entities by type.** Keep separate tables, collections or indexes for types such as persons, places and objects when that makes lookups faster or simpler. The integration layer routes `{entity}` to the right store, for example by:
  - including a stable routing hint in generated path identifiers such as `person-1234` and `place-9012`, which map to the persons and places stores. The hint identifies the store, not the entity's current type, and stays unchanged if the entity's type changes; or
  - keeping a lookup index that records which store holds each entity, for example by mapping `{entity}` to an entity type or directly to the store name.
- **Store shared and type-specific properties separately.** Keep the common properties of all entities in one table and type-specific properties in separate tables, linked by the same identifier. The entity still has one `{entity}` and one lookup.
- **Sharding or partitioning by identifier.** When one logical store becomes too large for one server, split it into several parts. For example, the integration layer may distribute the store over four servers, numbered 0 to 3. To choose a server, it applies a fixed rule to `{entity}`, such as using the first character or a hash value. For example, the rule may assign `person-1234` to server 2, so every lookup of that entity goes to server 2. The entity type is not needed for this routing.

In all strategies, `{entity}` remains globally unique and stable. Presentation layers do not need to know the chosen strategy; they follow the entity URI from collection items and entity properties.

## Endpoint: Retrieve an entity

The endpoint retrieves one entity by its URI. The integration layer _MUST_ implement this endpoint if it publishes at least one entity.

### HTTP request

`GET /{version}/entities/{entity}`

### Path parameters

| Name      | Value type | Cardinality | Description                                         |
| --------- | ---------- | ----------- | --------------------------------------------------- |
| `version` | string     | 1           | The version of the API. Example: `v1`.              |
| `entity`  | string     | 1           | The path identifier of the entity. Example: `1234`. |

### Query parameters

None.

### Request headers

| Name              | Value type | Cardinality | Description                                                                                                                                                                                                                                            |
| ----------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Accept-Language` | string     | 0 or 1      | The preferred response language. If it is not sent, the integration layer uses its default supported language as the response language, or chooses one supported language deterministically if it has no default. See [Languages](rules.md#languages). |

### Request body

None.

### Response body

The response body _MUST_ contain at least the properties underneath. Additional properties depend on the data model of the entity, defined by the integration layer.

| Name       | Value type   | Cardinality | Description                                                                                                                                                              |
| ---------- | ------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@context` | string       | 1           | The URI of the JSON-LD context that maps the terms in the response to URIs.                                                                                              |
| `id`       | string       | 1           | The identifier of the entity.                                                                                                                                            |
| `type`     | array        | 1           | The types of the entity. It _MUST_ contain at least one type. It _MUST_ be an array, even when the entity has only one type, for predictable use by presentation layers. |
| `type[*]`  | string       | 1           | A type of the entity.                                                                                                                                                    |
| `name`     | Language map | 1           | The name of the entity.                                                                                                                                                  |

### Example

An example request from a presentation layer:

```http
GET /v1/entities/1234
Host: example.org
```

The request indicates that the integration layer should return the entity with path identifier `1234`.

The response body depends on the data model of the entity. An example:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
  "id": "https://example.org/v1/entities/1234",
  "type": ["CreativeWork"],
  "name": { "en": ["The Night Watch"] },
  "additionalType": [
    {
      "id": "https://example.org/v1/entities/1122",
      "type": ["DefinedTerm"],
      "name": { "en": ["Painting"] }
    }
  ],
  "description": {
    "en": [
      "Rembrandt’s largest, most famous canvas was made for the Arquebusiers guild hall (...)"
    ]
  },
  "isBasedOn": {
    "id": "https://id.rijksmuseum.nl/200107928"
  },
  "associatedMedia": {
    "id": "https://iiif.micr.io/PJEZO/manifest",
    "encodingFormat": "application/ld+json;profile=\"http://iiif.io/api/presentation/3/context.json\""
  },
  "dateCreated": "1642",
  "creator": [
    {
      "id": "https://example.org/v1/entities/5678",
      "type": ["Person"],
      "name": { "en": ["Rembrandt"] }
    }
  ],
  "locationCreated": [
    {
      "id": "https://example.org/v1/entities/9012",
      "type": ["Place"],
      "name": { "en": ["Amsterdam"] }
    }
  ]
  // Other properties...
}
```

The response indicates that this entity is a `CreativeWork` and has name 'The Night Watch'. It is linked to other entities of types `DefinedTerm`, `Person` and `Place`.

## Listing entities

The specification does not define an endpoint that retrieves all entities, such as `/v1/entities`. A complete listing of all entities of all types generally provides no benefit to a presentation layer or its users. Presentation layers find entities through [curated collections](collections.md), where they can browse and filter and use search, facets and suggestions. An integration layer that needs a complete listing for internal use, for example in an admin tool, can provide a separate API for it outside the scope of this specification.
