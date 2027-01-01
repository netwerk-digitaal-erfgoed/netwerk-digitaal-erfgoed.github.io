---
slug: /integration-layer-api/rest/resources
sidebar_position: 3
---

# Resources

## Introduction

The API of an integration layer is centred around resources. A resource represents a 'thing' of a certain type. It can correspond to anything — from a physical object (e.g. a building or a person) to an abstract concept (e.g. a collection or a type of art work).

## Languages

The integration layer makes information accessible through its resources. Data providers supply this information. The information may be in a single language or multilingual, and translations may be complete or missing. For example, the name of 'The Night Watch' may be available in Dutch and English, while its description may be available only in Dutch; the available languages can differ per property. The specification defines a consistent way to handle multiple languages, property-specific language differences and missing translations.

The integration layer _MUST_ serve content intended for end users in one or more languages. It _MAY_ choose which languages it supports, depending on the presentation layers it serves. Whichever languages it chooses, a resource is the same resource in every supported language and keeps the same identifier — 'The Night Watch' remains the same painting whether its name is in Dutch or English. The integration layer _MUST_ make every resource available in every language it supports. The integration layer selects a response language for each request: the language in which it represents content intended for end users. The response language determines which literals the integration layer returns for a resource. A user who browses in Dutch still finds a resource whose literals are available only in English; the integration layer can omit those literals, but it still returns the resource.

The integration layer negotiates the response language from the `Accept-Language` header, using the [language negotiation rules](rules.md#languages). It represents each resource in every supported language using the information that its data providers supply. The integration layer _MUST_ use the response language for a property when literals in that language are available. If a data provider does not provide a translation for a property, the integration layer _MAY_ omit that property, or choose a fallback language and use a literal from that language. A response _MAY_ therefore contain literals in more than one language. The presentation layer can see which language it received, including when the literal is a fallback. If a resource has no literals available in the response language, the integration layer _MAY_ serve only its language-independent properties.

### Available languages

The integration layer _MUST_ publish the languages it supports for content intended for end users at the API root in the `availableLanguages` property. `availableLanguages` _MUST_ contain one or more language tags. Every tag _MUST_ conform to [BCP 47](https://www.rfc-editor.org/rfc/rfc5646.html). For example:

```json
{
  "availableLanguages": ["en", "nl"]
}
```

This indicates that the integration layer supports English and Dutch for that content. The integration layer _MAY_ list the language tags in any order; the order does not indicate a preference or a default language. The example lists them alphabetically.

`und` is a special language tag. It indicates that the language of a literal is unknown. It is not a supported language, however. The integration layer _MUST NOT_ list `und` in `availableLanguages`.

Developer-focused content, such as [error responses](rules.md#error-handling), is not subject to language negotiation and uses a fixed language. That language may differ from the languages published in `availableLanguages`.

## Data model

This specification defines resource types on several pages. This page describes the generic types from which all other resource types extend.

| Name       | Description                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resource   | A 'thing' of a certain type. All other resource types extend from it. It is the umbrella term for everything the integration layer publishes and a presentation layer can interact with. A Resource is abstract: there is no resource whose type is `Resource` — it needs a concrete type. This specification defines a number of concrete types. The integration layer may additionally [define its own types](vocabularies.md). |
| Collection | An ordered list of resources. A Collection may contain further collections, and may consist of pages, containing sublists of the resources in the collection.                                                                                                                                                                                                                                                                     |
| Page       | An ordered sublist of resources within a Collection.                                                                                                                                                                                                                                                                                                                                                                              |

The following class diagram visualises the relationships between the resource types:

```mermaid
---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram

class Resource {
  <<abstract>>
  id
  type
  name
}

class Collection {
  total items
  total estimated items
}

class Page

Resource <|-- Collection
Resource <|-- Page

Collection *-- Collection : items
Collection --> Collection : part of, belongs to, facets, suggestions
Collection --> Page : first, last
Collection *-- Resource : items
Page --> Collection : part of
Page --> Page : previous, next
Page *-- Resource : items
```

<br />

The [Collections](collections.md), [Entities](entities.md), [Facets](facets.md) and [Suggestions](suggestions.md) pages define the resource types that specialise them.

### Language maps

A resource has properties. Some of these properties contain literals. These literals may be in a specific language, such as Dutch or English. A property that contains such literals is a _language-aware property_. It must be clear which language each literal is in, because a presentation layer needs this to determine how to display the literal and provide a sound user experience.

This specification uses a [JSON-LD language map](https://www.w3.org/TR/json-ld/#language-maps) for this: an object that maps [BCP 47 language tags](https://www.rfc-editor.org/rfc/rfc5646.html) to arrays of literals. For example:

```json
"name": { "en": ["The Night Watch"] }
```

This example indicates that the name of this resource is available in English (`en`), and that the name is 'The Night Watch'.

A resource may also have a property with two or more literals. For example:

```json
"alternateName": {
  "en": [
    "The company of Captain Frans Banninck Cocq and Lieutenant Willem van Ruytenburch (...)",
    "Officers and other civic guardsmen of District II in Amsterdam (...)"
  ]
}
```

This example indicates that the alternate name of this resource is available in English (`en`), and that their are two name variations.

A language map _MUST_ contain at least one language tag. Each language tag _MUST_ map to a non-empty array of literals. A literal under a specific language tag is in that language. A language-aware property that can hold only one value _MUST_ contain exactly one literal for each language tag. A language-aware property that may contain multiple values _MAY_ contain several literals for each language tag. A language map _MAY_ contain more than one language tag.

A data provider may supply a literal without a language tag. If the integration layer can determine the literal's language from the dataset description that the data provider supplies, it _MUST_ use that language tag. Otherwise, it _MUST_ use the tag `und` if it includes the literal in a language-aware property. It _MAY_ omit the literal instead.

The integration layer normally includes the response language when literals are available in it. Otherwise, the map includes a fallback language when the integration layer chooses one; it _MAY_ include a literal under `und` when a resource has no literals in the response language. For example, if a presentation layer requests English and receives only a Dutch literal for the name, it can see that the literal is a fallback:

```json
"name": { "nl": ["De Nachtwacht"] }
```

This shows that the name is in Dutch. The presentation layer can mark the literal as Dutch, show it with a language indicator, or hide it. A presentation layer _MUST_ determine the language of each literal from its language map and _MUST NOT_ assume that every literal is in the response language. See [Languages](#languages) for how the integration layer selects languages and fallbacks.

A presentation layer _MUST NOT_ present a literal under `und` as being in the response language or in any other specific language. It _MAY_ display the literal without a language indicator, for example as a fallback when no literal in the response language is available, or hide it.

#### Design considerations

These design considerations guide the choice of language maps:

- **Alignment with IIIF.** Language maps follow the [language-map design of the IIIF Presentation API](https://iiif.io/api/presentation/3.0/#44-language-of-property-values), a well-established standard in the cultural heritage sector. This specification uses the BCP 47 tag `und` for literals whose language is unknown; IIIF uses the key `none` instead.
- **Future multilingual responses without a breaking change.** Multilinguality means serving language-aware properties in several languages in the same response, not just one. The specification needs a way to model this if it later serves such responses. Language maps already provide that model: adding another language only adds a language tag and keeps the same shape. The current specification does not require this; most maps contain one language.
- **No collision with vocabulary properties.** Language maps associate literals with language tags instead of vocabulary property names. They therefore do not reserve common property names such as `value` or `language` in the [vocabulary an integration layer defines for its entities](vocabularies.md#entity-vocabulary). Integration layers remain free to define those names as ordinary properties.

## Resource

A Resource, regardless of type, contains at least the following properties:

| Name   | Value type      | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------ | --------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type` | string or array | 0 or 1      | The type of the resource. For a resource defined by this specification, such as a [Collection](resources.md#collection) or [Page](resources.md#page), it _MUST_ be a string. For an [Entity](entities.md), it _MUST_ be an array of strings. It _MUST_ be set for a resource that the integration layer exposes in its own API. It _MAY_ be omitted for a resource that it only references at a URI outside its API. This specification defines a number of types. The integration layer may additionally define its own types. |
| `id`   | string          | 0 or 1      | The identifier of the resource, if known. It _MUST_ be a dereferenceable [HTTP URI](https://httpwg.org/specs/rfc9110.html#uri.schemes). Optional for resources that the integration layer does not expose at a URI of their own, such as [Suggestion Items](suggestions.md), [Keyword Values](suggestions.md), [Facet Items](facets.md) or [Facet Values](facets.md).                                                                                                                                                           |
| `name` | Language map    | 0 or 1      | The human-readable name of the resource, if known. A presentation layer may display it to identify the resource, for example as a heading or in a list.                                                                                                                                                                                                                                                                                                                                                                         |

The integration layer includes these properties to let a presentation layer distinguish resources: `id` identifies a resource unambiguously, `type` describes what kind of resource it is, and `name` provides a human-readable name that the presentation layer can display.

Not every resource described in this specification is a resource of the data model. A [Queryables](queryables-sortables.md#queryables) or [Sortables](queryables-sortables.md#sortables) resource returns a JSON Schema document, and an [error response](rules.md#error-handling) contains a Problem Details document. Those documents follow their own standards; their properties may differ from the Resource properties described above.

### Example

The following example shows how an integration layer may model a resource:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json",
  "id": "https://example.org/v1/entities/1234",
  "type": ["CreativeWork"],
  "name": { "en": ["The Night Watch"] },
  // And then, depending on the resource, other properties, such as:
  "additionalType": [
    {
      "id": "https://example.org/v1/entities/5678",
      "type": ["DefinedTerm"],
      "name": { "en": ["Painting"] }
    }
  ],
  "isBasedOn": {
    "id": "https://id.rijksmuseum.nl/200107928"
  }
}
```

The example shows that:

- The resource has identifier `https://example.org/v1/entities/1234`, is a `CreativeWork` and has name 'The Night Watch'.
- Every item in `additionalType` is also a resource and has the same top-level properties: `id`, `type` and `name`.
- The resource in `isBasedOn` is external to the API. Its `id` is known, but its `type` and `name` are not.

## Collection

A Collection contains at least the following properties:

| Name                  | Value type   | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | ------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `type`                | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `name`                | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `totalItems`          | number       | 0 or 1      | The exact total number of items in the collection, being its further collections, its resources, or both. The property _MAY_ be omitted by the integration layer if the exact total is too costly to calculate. Mutually exclusive with `estimatedTotalItems`.                                                                                                                                                                                 |
| `estimatedTotalItems` | number       | 0 or 1      | An estimate of the total number of items in the collection. It can be higher or lower than the real total. The property _MAY_ be omitted by the integration layer if it has no estimate. Mutually exclusive with `totalItems`.                                                                                                                                                                                                                 |
| `items`               | array        | 0 or 1      | A list of the items in the collection. Not set if the Collection is divided into [pages](resources.md#page); the items of the first page are in `first`.                                                                                                                                                                                                                                                                                       |
| `items[*]`            | Resource     | 1           | A [Resource](resources.md#resource). A resource can be of [any type](#data-model), including `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                 |
| `pageUriTemplate`     | string       | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the collection is divided into pages that can be addressed by number. See [Pagination](#pagination).                                                                                                                                                                                               |
| `first`               | Page         | 0 or 1      | The first page in the collection, including its items and references to other pages. It has the properties of a [Page](#page), except `partOf`. Not set if the collection is empty or if it is not divided into pages.                                                                                                                                                                                                                         |
| `first.id`            | string       | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                                                                                                                                                                                            |
| `first.type`          | string       | 1           | The type of the first page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                         |
| `first.name`          | Language map | 0 or 1      | The name of the first page, if the integration layer provides one.                                                                                                                                                                                                                                                                                                                                                                             |
| `first.items`         | array        | 1           | The items of the first page. A first page always has at least one item.                                                                                                                                                                                                                                                                                                                                                                        |
| `first.items[*]`      | Resource     | 1           | A [Resource](resources.md#resource). A resource can be of [any type](#data-model), including `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                 |
| `first.next`          | Page         | 0 or 1      | The page after the first page. Not set if there is no next page.                                                                                                                                                                                                                                                                                                                                                                               |
| `first.next.id`       | string       | 1           | The identifier of the next page.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `first.next.type`     | string       | 1           | The type of the next page. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                            |
| `last`                | Page         | 0 or 1      | The last page in the collection. Not set if the collection is empty, if the last page is the same as the first page, if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)), or if the collection is not divided into [pages](resources.md#page).                                                                                                                               |
| `last.id`             | string       | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                                                                                                                                                                                             |
| `last.type`           | string       | 1           | The type of the last page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                                                                                                                                                                          |
| `partOf`              | array        | 0 or 1      | The collections of which this collection is a part. Not set if this collection is not a part of any other collection.                                                                                                                                                                                                                                                                                                                          |
| `partOf[*]`           | Collection   | 1           | A collection of which this collection is a part.                                                                                                                                                                                                                                                                                                                                                                                               |
| `partOf[*].id`        | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `partOf[*].type`      | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `partOf[*].name`      | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `belongsTo`           | Collection   | 0 or 1      | The collection that the collections in this collection belong to, such as a list of [facet collections](facets.md) that belongs to a curated collection. Not set if this collection does not group collections of another collection.                                                                                                                                                                                                          |
| `belongsTo.id`        | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `belongsTo.type`      | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `belongsTo.name`      | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `facets`              | Collection   | 0 or 1      | The collection of this collection's facet collections. Not set if the collection does not offer facets, or if the collection is a facet collection: a facet collection _MUST NOT_ offer facets itself. See [Facets](facets.md).                                                                                                                                                                                                                |
| `facets.id`           | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `facets.type`         | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `facets.name`         | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `suggestions`         | Collection   | 0 or 1      | The collection of this collection's suggestion collections. Not set if the collection does not offer suggestions, or if the collection is a suggestion collection: a suggestion collection _MUST NOT_ offer suggestions itself. See [Suggestions](suggestions.md).                                                                                                                                                                             |
| `suggestions.id`      | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `suggestions.type`    | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                                                                                                                                                                                                     |
| `suggestions.name`    | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `links`               | array        | 0 or 1      | Links to related resources that are not part of the data model. The integration layer _MUST_ include a link to the [Queryables](queryables-sortables.md#queryables) resource if the collection supports filtering its items by properties, and to the [Sortables](queryables-sortables.md#sortables) resource if the collection supports sorting its items by properties. It _MUST_ omit `links` if it includes no links. See [Links](#links). |
| `links[*]`            | object       | 1           | A link object.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `links[*].href`       | string       | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `links[*].rel`        | string       | 1           | The URI of the link relation type. For a link to a Queryables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/queryables`. For a link to a Sortables resource, its value _MUST_ be `http://www.opengis.net/def/rel/ogc/1.0/sortables`.                                                                                                                                                                                   |
| `links[*].type`       | string       | 0 or 1      | The media type of the linked resource. If it is set for a link to a Queryables or Sortables resource, its value _MUST_ be `application/schema+json`.                                                                                                                                                                                                                                                                                           |
| `links[*].title`      | string       | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it.                                                                                                                                                                                                                                                                             |
| `capabilities`        | array        | 0 or 1      | The URIs of the capabilities the integration layer implements for this collection. It _MUST_ be omitted if the collection supports no capabilities. See [Capability discovery](#capability-discovery).                                                                                                                                                                                                                                         |

### Graph

Collections form a graph: collections are connected to each other by containing each other. The `items` of a collection can contain further collections, and a collection can be part of more than one collection. There is no separate type for a 'collection of collections': a collection that groups other collections is a collection like any other.

The following diagram shows a simple collection graph. The root contains two collections that do not contain further collections themselves:

```mermaid
---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram

class All["All collections"]
class HeritageObjects["Heritage objects collection"]
class Persons["Persons collection"]

All --> HeritageObjects : contains
All --> Persons : contains
```

<br />

The next diagram shows a more complex graph. The 'Churches collection' is an example of an overlapping classification: it is part of both the 'Architecture collection' and the 'Religious heritage collection', which are collections about built works. The 'Dutch artists collection' is an example of a thematic cross-listing: it is part of both the 'Dutch persons collection' and the 'Artists collection', which are collections about persons.

```mermaid
---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram

class All["All collections"]
class Architecture["Architecture collection"]
class ReligiousHeritage["Religious heritage collection"]
class Churches["Churches collection"]
class DutchPersons["Dutch persons collection"]
class Artists["Artists collection"]
class DutchArtists["Dutch artists collection"]

All --> Architecture : contains
All --> ReligiousHeritage : contains
All --> DutchPersons : contains
All --> Artists : contains
Architecture --> Churches : contains
ReligiousHeritage --> Churches : contains
DutchPersons --> DutchArtists : contains
Artists --> DutchArtists : contains
```

<br />

Every collection graph has one root: the collection that has no `partOf`. The integration layer _MUST_ give every other collection in that graph a `partOf`. A collection's `partOf` _MUST_ list every collection that directly contains it in its `items` or on one of its pages, and no others. It does not list collections that contain it only through another collection. This makes the graph connected and every collection in it reachable from its root. A collection _MUST NOT_ be part of itself, directly or indirectly: the graph _MUST_ be acyclic — a presentation layer can traverse it without looping.

An integration layer _MAY_ offer more than one collection graph. The [facet collections](facets.md#endpoint-retrieve-the-facet-collections-of-a-collection) and [suggestion collections](suggestions.md#endpoint-retrieve-the-suggestion-collections-of-a-collection) of a collection, for example, form graphs of their own. Their root is not part of the collection graph of that collection — it has no `partOf` and uses `belongsTo` instead.

A presentation layer walks a graph from its root. It requests the root, and for every item in `items` or `first.items` it recurses if the item's `type` is `Collection` or a specialisation of it, and processes the item as a resource otherwise. Because a collection can appear in more than one collection, a presentation layer processes each collection only once and keeps track of the collections it has already visited. It does not need to know in advance whether a collection holds further collections or resources, or whether the collections it encounters are divided into pages. Every collection, including one that groups other collections, can be divided into pages, so a graph with many branches can be traversed a page at a time.

### Paths

Every collection has a path: the URI a presentation layer uses to request it. The path of a collection is independent of the collections it is a part of: adding, removing or changing a parent does not change its path.

This specification defines the paths of some collections and the endpoints that belong to them. In the paths below, `{collection-path}` is the path of a collection, wherever that collection is exposed. Examples are `/{version}/collections` for the root collection, `/{version}/collections/{collection}` for another collection, and the nested path of a facet collection or suggestion collection.

| Path                                         | Resource or endpoint                                                                                                       |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `/{version}/collections`                     | The [root curated collection](collections.md#endpoint-retrieve-the-root-collection).                                       |
| `/{version}/collections/{collection}`        | A [curated collection](collections.md#endpoint-retrieve-a-collection).                                                     |
| `{collection-path}/search`                   | The [advanced search endpoint](advanced-search.md#endpoint-advanced-search) of a collection.                               |
| `{collection-path}/queryables`               | The [Queryables resource](queryables-sortables.md#endpoint-retrieve-the-queryables-of-a-collection) of a collection.       |
| `{collection-path}/sortables`                | The [Sortables resource](queryables-sortables.md#endpoint-retrieve-the-sortables-of-a-collection) of a collection.         |
| `{collection-path}/facets`                   | The [facet collections](facets.md#endpoint-retrieve-the-facet-collections-of-a-collection) of a collection.                |
| `{collection-path}/facets/{facet}`           | One [facet collection](facets.md#endpoint-retrieve-a-facet-collection).                                                    |
| `{collection-path}/suggestions`              | The [suggestion collections](suggestions.md#endpoint-retrieve-the-suggestion-collections-of-a-collection) of a collection. |
| `{collection-path}/suggestions/{suggestion}` | One [suggestion collection](suggestions.md#endpoint-retrieve-a-suggestion-collection).                                     |

The words `collections`, `facets`, `queryables`, `sortables`, `suggestions` and `search` are reserved: the identifying part of a path, such as `{collection}`, `{facet}` or `{suggestion}`, _MUST NOT_ be one of them. A path like `/{version}/collections/facets` would otherwise match two of the paths above at once: the collection 'facets', and the facet collections of the root collection. Neither the integration layer nor a presentation layer can then say which one a URI means. A collection named `search` would in the same way be indistinguishable from the advanced search endpoint of the root collection.

A presentation layer does not have to build these paths. It finds the facet collections and the suggestion collections of a collection in the `facets` and `suggestions` properties, and the Queryables and Sortables resources in the collection's `links` property. These references hold the full URI of each resource. The fixed paths tell an integration layer where to put them, and give a presentation layer a URI it can link to.

An integration layer chooses the identifying part of each path. See [Path identifiers](#path-identifiers) for the requirements. A collection has one path, regardless of how many collections it is a part of.

### Links

A collection refers to related resources in two ways. Properties such as `facets` and `suggestions` contain resources of the data model: they are [Collection](resources.md#collection) resources with an identifier, type and language-aware name. Properties such as `first`, `last`, `prev`, `next`, `partOf` and `belongsTo` likewise contain collections or pages of the data model. The `links` property is different. It points to resources outside the data model: resources that describe how a presentation layer may query the collection, rather than content intended for end users. They have no language-aware name, do not belong to the collection graph and are not listed or traversed as items.

Each entry in the `links` property is a link object. A link object describes a relation between the collection and another resource. Link objects follow the [link relations model](https://docs.ogc.org/is/19-072/19-072.html#_11b9b4f7-42fc-413a-b63a-e7fb060b5e4b) of the Open Geospatial Consortium (OGC). A link object has the following properties:

| Name    | Value type | Cardinality | Description                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href`  | string     | 1           | The full URI of the linked resource.                                                                                                                                                                                                                                                                                                                                         |
| `rel`   | string     | 1           | The URI of the link relation type.                                                                                                                                                                                                                                                                                                                                           |
| `type`  | string     | 0 or 1      | The media type of the linked resource.                                                                                                                                                                                                                                                                                                                                       |
| `title` | string     | 0 or 1      | A human-readable label for the linked resource, in the fixed developer language of the Queryables and Sortables resources. The integration layer _MAY_ include it. A `title` is not subject to [language negotiation](rules.md#languages). A presentation layer uses its own labels for end users and cannot assume that a title is present or in the language of its users. |

The links that this specification currently defines are links to [Queryables](queryables-sortables.md#queryables) and [Sortables](queryables-sortables.md#sortables) resources. The `links` property is extensible. Other relation types may be added for other linked resources. A presentation layer _MAY_ follow links with relation types it recognises and _MUST_ ignore links with relation types it does not recognise.

### Example

Example of how a root curated collection is modelled:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections",
  "type": "Collection",
  "name": { "en": ["Collections"] },
  "totalItems": 2,
  "items": [
    {
      "id": "https://example.org/v1/collections/objects",
      "type": "Collection",
      "name": { "en": ["Heritage objects"] }
    },
    {
      "id": "https://example.org/v1/collections/persons",
      "type": "Collection",
      "name": { "en": ["Persons"] }
    }
  ]
}
```

The example shows that the root groups two further collections, 'Heritage objects' and 'Persons'.

Example of how a collection divided into pages is modelled:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects",
  "type": "Collection",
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
      "type": "Collection",
      "name": { "en": ["Collections"] }
    }
  ]
}
```

The example shows that this collection consists of 195 items. It includes the first page in `first`, with its items and a reference to the next page.

Example of how a collection links to its Queryables and Sortables resources:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects",
  "type": "Collection",
  "name": { "en": ["Heritage objects"] },
  "totalItems": 195,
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
  "links": [
    {
      "href": "https://example.org/v1/collections/objects/queryables",
      "rel": "http://www.opengis.net/def/rel/ogc/1.0/queryables"
    },
    {
      "href": "https://example.org/v1/collections/objects/sortables",
      "rel": "http://www.opengis.net/def/rel/ogc/1.0/sortables"
    }
  ]
}
```

The example shows that the collection links to resources that are not part of its data model: it supports filtering by properties and sorting its items by properties.

## Page

A Page contains at least the following properties:

| Name                         | Value type   | Cardinality | Description                                                                                                                                                                                                                                                           |
| ---------------------------- | ------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                         | string       | 1           | The identifier of the page.                                                                                                                                                                                                                                           |
| `type`                       | string       | 1           | The type of the page. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                                        |
| `name`                       | Language map | 0 or 1      | The name of the page, if the integration layer provides one.                                                                                                                                                                                                          |
| `items`                      | array        | 1           | A list of resources in the page. Empty if there are no resources.                                                                                                                                                                                                     |
| `items[*]`                   | Resource     | 1           | A [Resource](resources.md#resource). A resource can be of [any type](#data-model).                                                                                                                                                                                    |
| `prev`                       | Page         | 0 or 1      | The previous page in the collection. Not set if there is no previous page.                                                                                                                                                                                            |
| `prev.id`                    | string       | 1           | The identifier of the previous page in the collection.                                                                                                                                                                                                                |
| `prev.type`                  | string       | 1           | The type of the previous page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                             |
| `next`                       | Page         | 0 or 1      | The next page in the collection. Not set if there is no next page.                                                                                                                                                                                                    |
| `next.id`                    | string       | 1           | The identifier of the next page in the collection.                                                                                                                                                                                                                    |
| `next.type`                  | string       | 1           | The type of the next page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                 |
| `partOf`                     | Collection   | 0 or 1      | The collection to which the items contained by the page belong. It _MUST_ be set unless the page is embedded in the `first` property of its collection: the collection that contains it is the collection it belongs to.                                              |
| `partOf.id`                  | string       | 1           | The identifier of the collection.                                                                                                                                                                                                                                     |
| `partOf.type`                | string       | 1           | The type of the collection. It _MUST_ be `Collection` or a specialisation.                                                                                                                                                                                            |
| `partOf.name`                | Language map | 1           | The name of the collection.                                                                                                                                                                                                                                           |
| `partOf.totalItems`          | number       | 0 or 1      | The exact total number of items in the collection, being its further collections, its resources, or both. The property _MAY_ be omitted by the integration layer if the exact total is too costly to calculate. Mutually exclusive with `partOf.estimatedTotalItems`. |
| `partOf.estimatedTotalItems` | number       | 0 or 1      | An estimate of the total number of items in the collection. It can be higher or lower than the real total. The property _MAY_ be omitted by the integration layer if it has no estimate. Mutually exclusive with `partOf.totalItems`.                                 |
| `partOf.pageUriTemplate`     | string       | 0 or 1      | A [URI template](https://www.rfc-editor.org/rfc/rfc6570.html) for the pages of the collection. It contains the `page` variable. Set only if the pages can be addressed by number. See [Pagination](#pagination).                                                      |
| `partOf.first`               | Page         | 1           | The first page in the collection.                                                                                                                                                                                                                                     |
| `partOf.first.id`            | string       | 1           | The identifier of the first page in the collection.                                                                                                                                                                                                                   |
| `partOf.first.type`          | string       | 1           | The type of the first page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                |
| `partOf.last`                | Page         | 0 or 1      | The last page in the collection. Not set if the last page is the same as the first page, or if the last page is unknown (e.g. in case of [cursor navigation](resources.md#page-navigation-and-cursor-navigation)).                                                    |
| `partOf.last.id`             | string       | 1           | The identifier of the last page in the collection.                                                                                                                                                                                                                    |
| `partOf.last.type`           | string       | 1           | The type of the last page in the collection. It _MUST_ be `Page` or a specialisation.                                                                                                                                                                                 |

### Pagination

Pagination means splitting the items of a collection into smaller lists. Each smaller list is a Page.

An integration layer needs pagination when its collections are large. A single collection may contain hundreds of thousands of items. It is impractical to return all of them in one response: the response takes long to build and long to download, and a presentation layer usually shows only a few items at a time. With pagination, the integration layer returns a small number of items per response, and the presentation layer asks for more only when it needs more.

An integration layer _MAY_ divide any collection into pages. It does not have to. The integration layer _MAY_ also return all of a collection's items at once, in the collection's `items` property.

#### Pages and collections

A collection that is divided into pages has two properties that point to its pages:

- `first`: the first page of the collection, including its items.
- `last`: the last page of the collection, if the integration layer knows it.

A page has three properties that point to its place in the collection:

- `prev`: the page before it, if there is one.
- `next`: the page after it, if there is one.
- `partOf`: the collection that the page belongs to.

If a collection is divided into pages, the integration layer _MUST_ include the first page in `first`, with that page's items and, if there is one, its `next` page reference. This allows a presentation layer to retrieve the first page from the collection response, without a second request. The number of items and their order are determined by the collection, but can be changed by the presentation layer.

In a collection response, only `first` contains items. `last` is a reference, and the `prev` and `next` properties of a page are references too. With these properties, a presentation layer walks through a collection. It requests the collection and retrieves the first page from `first`. It then follows `first.next` until there is no `next` left; at that point it has reached the end. It goes back with `prev`, or it jumps to the end with the collection's `last`.

A collection that is empty is not divided into pages: it has no `first`, and its `items` is empty.

The `prev` and the `next` of a page _MUST_ be pages of the same collection. They _MUST_ also point back at each other: if the `next` of one page is another page, the `prev` of that other page _MUST_ be the first one. The pages of a collection _MUST_ form one sequence without loops, so that a presentation layer can walk through them without getting stuck. The `first` of a collection _MUST_ be the page that has no `prev`. Its `last`, if it is set, _MUST_ be the page that has no `next`.

The following diagram visualises the relationships:

```mermaid
---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram

class Collection
class Page1["Page 1"]
class Page2["Page 2"]
class Page3["Page 3"]

Collection --> Page1 : first
Collection --> Page3 : last
Page1 --> Page2 : next
Page2 --> Page1 : prev
Page2 --> Page3 : next
Page3 --> Page2 : prev
Page1 --> Collection : partOf
Page2 --> Collection : partOf
Page3 --> Collection : partOf
```

#### Page navigation and cursor navigation

An integration layer uses one of two pagination strategies: page navigation and cursor navigation. A presentation layer asks for a page with the `page` query parameter. The value of `page` is either a number or a cursor:

- **Page navigation**: the value is a number that says which page the presentation layer wants, such as `?page=3`.
- **Cursor navigation**: the value is a token that the integration layer has given itself, such as `?page=eyJpZCI6MTIzfQ`. The token points to a place in the collection.

Both are allowed. An integration layer _MAY_ use page navigation, _MAY_ use cursor navigation, and _MAY_ use both across its collections. For predictable navigation, it is _RECOMMENDED_ that an integration layer uses the same strategy for all of its collections, so that a presentation layer can handle every collection in one way.

Page navigation is easy to use. A presentation layer can send a user straight to page 7, and the user sees 'page 7 of 20'. The cost is that the integration layer has to count or skip over items, which becomes slow on a large collection. It also becomes less reliable over time: if items are added or removed while a user is browsing, the numbers move, and the user can see an item twice or miss it.

With cursor navigation, the integration layer does not have to count. It remembers where the previous response ended and continues from there. This is fast on a large collection, and it does not shift when items are added or removed. The cost is that a presentation layer cannot jump to an arbitrary page, because it has no number to jump to. For that reason a collection that uses cursor navigation usually has no `last` page: the integration layer does not know which page is last.

A cursor is a token that only the integration layer understands. A presentation layer _MUST_ pass a cursor back unchanged, and _MUST NOT_ try to read it or build one. A cursor _MUST_ only be used with the collection and the query it came from. A presentation layer _MUST NOT_ reuse a cursor for another collection or another query.

Counting all items of a collection costs time. Page navigation usually needs that number to know which page comes last, and cursor navigation usually does not. An integration layer that uses page navigation _MAY_ return an exact `totalItems`, and an integration layer that uses cursor navigation _MAY_ return an `estimatedTotalItems`. An integration layer _MAY_ return either property with either strategy.

An integration layer _MUST_ respond with a `400` status code if `page` has a value of the wrong kind for the strategy that the collection uses: a number where the collection expects a cursor, or a cursor where it expects a number. It _MUST NOT_ treat a `page` value it does not understand as page 1, because a presentation layer would then be shown the wrong page without knowing it.

#### Page URI template

With page navigation, a presentation layer can build the URI of any page itself. The collection tells it how with its [`pageUriTemplate`](#collection) property. The property is a [URI template](https://www.rfc-editor.org/rfc/rfc6570.html). The template contains the `page` variable. A presentation layer can expand it with a number. For example:

```
https://example.org/v1/collections/objects{?page}
```

Expanding the template with `3` gives `https://example.org/v1/collections/objects?page=3`. If the URI has other query parameters, the template contains those too and appends the page with `{&page}`:

```
https://example.org/v1/collections/objects?q=rembrandt{&page}
```

Expanding this template with `3` gives `https://example.org/v1/collections/objects?q=rembrandt&page=3`. Because the integration layer builds the template, it contains every parameter that selects the result set, such as `q`, `sortby`, `limit`, `search` and `context`. A presentation layer _MUST NOT_ add or change any other parameter: it only fills in the page number. That way it cannot lose a filter or a sort order while navigating.

The value of the `page` variable is the number of the page. A presentation layer expands the template when it wants a specific page whose number it already knows, such as the page that a user selected or the page it calculated from an item offset. Only when it starts from a page URI that it did not build itself, such as a bookmark or an external link, does it read the `page` query parameter of that URI to learn the number.

If a collection is divided into pages and uses page navigation, the integration layer _MUST_ set `pageUriTemplate`. The template _MUST_ be a valid URI template and _MUST_ contain the `page` variable. Expanding it with a number _MUST_ return that page of the same collection and the same result set. The first page _MUST_ be page `1`.

If a collection uses cursor navigation, the integration layer _MUST NOT_ set `pageUriTemplate`. A cursor is a token that only the integration layer can make. A presentation layer cannot construct one; it can only follow the page URIs that the integration layer returns. If a collection is not divided into pages, the integration layer _MUST NOT_ set `pageUriTemplate` either.

### Example

The examples below show the two ways in which a presentation layer can navigate through a collection.

Example of how a page with page navigation is modelled:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects?page=3",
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
    "id": "https://example.org/v1/collections/objects?page=2",
    "type": "Page"
  },
  "next": {
    "id": "https://example.org/v1/collections/objects?page=4",
    "type": "Page"
  },
  "partOf": {
    "id": "https://example.org/v1/collections/objects",
    "type": "Collection",
    "name": { "en": ["Heritage objects"] },
    "totalItems": 195,
    "pageUriTemplate": "https://example.org/v1/collections/objects{?page}",
    "first": {
      "id": "https://example.org/v1/collections/objects?page=1",
      "type": "Page"
    },
    "last": {
      "id": "https://example.org/v1/collections/objects?page=20",
      "type": "Page"
    }
  }
}
```

The example shows that this page contains items (`items`), is related to a previous page (`prev`) and a next page (`next`) and its items are part of a collection (`partOf`). The `partOf` refers to the first page of the collection and, because the integration layer knows it, to the last page (`last`).

Example of how a page with cursor navigation is modelled:

```json
{
  "@context": "https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json",
  "id": "https://example.org/v1/collections/objects?page=eyJpZCI6MTIzfQ",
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
    "id": "https://example.org/v1/collections/objects?page=eyJpZCI6MTAwfQ",
    "type": "Page"
  },
  "next": {
    "id": "https://example.org/v1/collections/objects?page=eyJpZCI6MTQ1fQ",
    "type": "Page"
  },
  "partOf": {
    "id": "https://example.org/v1/collections/objects",
    "type": "Collection",
    "name": { "en": ["Heritage objects"] },
    "totalItems": 195,
    "first": {
      "id": "https://example.org/v1/collections/objects?page=eyJpZCI6MX0",
      "type": "Page"
    }
  }
}
```

The page in this example has the same properties as the previous one, with three differences. The page is identified by a cursor instead of a number. The `partOf` property has no `pageUriTemplate`, because a presentation layer cannot build a cursor itself. It also has no `last`, because the integration layer does not know which page is last. A presentation layer can walk through the collection with `next`, but it cannot jump to the end.

## Items in different languages {#items}

A collection or page response without a search or filter contains the same resources in every language. The integration layer _MUST NOT_ omit a resource from `items` because one of its properties has no value in the response language. The integration layer _MUST_ ensure that `totalItems` and `estimatedTotalItems` count the same resources in every language, and that the number of pages, `first` and `last` describe the same set.

When a request searches or filters a collection, the response contains only the matching items. Text matching _MAY_ be language-dependent: a query may match a name in one language and not in another. The integration layer decides how it matches text; it may match in the response language, in another language, or in all supported languages. The same search or filter can therefore return different items and a different `totalItems` per language. The language used for matching does not change the response language: the integration layer may match a resource by its English name and return its Dutch representation, or the other way around.

## Capability discovery

A collection can support features that go beyond returning its items, such as a simple search or an advanced search. Each of these is a **capability**: a feature that a collection supports and advertises in its `capabilities` property. This specification defines the following capabilities:

| Capability URI                                                      | Description                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `https://docs.nde.nl/integration-layer-api/rest/v0/simple-search`   | The collection supports a [simple search](simple-search.md#endpoint-simple-search).        |
| `https://docs.nde.nl/integration-layer-api/rest/v0/advanced-search` | The collection supports an [advanced search](advanced-search.md#endpoint-advanced-search). |

Capabilities are a property of a single collection. For example, a simple search or advanced search applies to the items of the collection that offers it and does not descend into its subcollections. A presentation layer _MUST NOT_ infer the capabilities of a collection from the capabilities of collections that contain it, directly or indirectly.

The `capabilities` property tells a presentation layer that a collection supports a feature. It does not tell it how to use that feature; the endpoints and query parameters of the collection do.

A collection advertises other features through a dedicated property or a link instead of a capability. For example, the `facets` property points to the collection's facet collections; see [Facets](facets.md). A link with the Queryables or Sortables relation type in `links` points to a Queryables or Sortables resource; see [Links](#links). These properties and links are not capabilities. Their presence shows that the collection supports the feature and where to find the related resource; their absence shows that it does not.

## Path identifiers

A path identifier is the part of a URI that distinguishes one resource from another. In `https://example.org/v1/entities/1234`, the path identifier of the entity is `1234`; in `https://example.org/v1/collections/objects`, the path identifier of the collection is `objects`. An integration layer chooses these path identifiers.

The following requirements apply to a path identifier:

1. A path identifier _MUST_ form one path segment. It _MUST NOT_ be empty, and it _MUST NOT_ be `.` or `..`.
1. Characters in a path identifier that are not allowed in a path segment or that would otherwise change the structure of the URI, such as a space, `/`, `?` or `#`, _MUST_ be percent-encoded.
1. A path identifier _MAY_ be a readable name, such as `objects` or `persons`, or an opaque identifier, such as a number (`1234`), a UUID (`01a259fd-acf5-767b-800e-2555f325e3a6`), a Nano ID (`d8fe02e4`) or a percent-encoded source identifier (`https%3A%2F%2Fid.rijksmuseum.nl%2F200107928`).
1. A path identifier _MUST_ be unique among the resources that share the same parent path in the URI. For example, two collections under `/v1/collections` cannot both use `objects`, but a collection under `/v1/collections` and an entity under `/v1/entities` can both use `objects`. This parent path is part of the URI, not a parent collection.
1. A path identifier _MUST_ stay the same for as long as the resource exists, including when the version of the API changes. For example, `/v1/collections/objects` becomes `/v2/collections/objects`, not `/v2/collections/artworks`.

Regardless of these requirements, a URI _MUST_ still be treated as an opaque string by a presentation layer. A presentation layer _MUST NOT_ rely on the pattern of a URI. The patterns help developers understand the API, not software to interact with it.
