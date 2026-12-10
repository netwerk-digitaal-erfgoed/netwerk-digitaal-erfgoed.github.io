---
slug: /integration-layer-api/rest
sidebar_position: 1
---

# REST API

## Introduction

This specification defines how integration layers and presentation layers exchange information using [REST](https://en.wikipedia.org/wiki/REST).

## Version

This is **version 0.11.1** of the specification.

It is the **initial development** version, version zero. Breaking changes are introduced within the same major version, following [semantic versioning for version zero](https://semver.org/#spec-item-4).

## Design considerations

The specification follows these considerations:

1. **Use standard REST patterns**. The specification leverages common RESTful practices to simplify API development and consumption.
2. **Adhere to Dutch government rules**. The specification adheres to the [REST API Design Rules](https://gitdocumentatie.logius.nl/publicatie/api/adr/2.2.2/) of the Dutch government to improve developer experience and interoperability.
3. **Build on existing standards**. The specification is inspired by existing data models and API specifications in the digital heritage and geospatial ecosystems, like [Activity Streams](https://www.w3.org/TR/activitystreams-core/), [IIIF APIs](https://iiif.io/api/), [Linked Art Search API](https://linked.art/api/1.0/search/), and [Open Geospatial Consortium APIs](https://ogcapi.ogc.org/).
4. **Stay agnostic and abstract**. The specification is an abstraction over the underlying data stores, query languages and technologies that integration layers use internally. It defines a standard API, but does not prescribe how an integration layer implements that API. This is crucial: integration layers differ in their data stores and software, and a presentation layer must be able to rely on the same API regardless of those choices.
5. **Support the goal of the NDE**. The specification makes specific choices to support the goal of the NDE: making digital heritage more accessible to end users. To reach this goal, the specification is tailored to facilitate the use of heritage information in presentation layers.

## Discovery

:::note To do

- Explain that the API specification uses discovery patterns; it makes API implementations dynamic and self-documenting. This is essential for a generic, extensible specification that can be used by all sorts of integration layers.
- Specify the root endpoint of the API, e.g. `/v1`.
  - This endpoint allows presentation layers to discover the entry points of the API (e.g. `/v1/entities`, `/v1/collections`) and its `availableLanguages`
  - Refer to the version of the NDE API reference specification that the API implements (e.g. `"conformsTo": "https://docs.nde.nl/integration-layer-api/rest/v1"`)
  - Draw inspiration from [OGC API](https://docs.ogc.org/is/19-072/19-072.html#_65d42b57-7d32-4f4e-963b-ba0d4f190f27)?
- Add support for OGC API's [conformance declaration](advanced-search.md#conformance) endpoint, to discover the CQL2 operators of the integration layer.
- Specify how an integration layer can extend the capabilities of its API using the patterns in the specification, e.g. with custom functionality or resources. Add examples.

:::

## A note about examples

Various examples in this specification illustrate how the rules, data models and endpoints work:

- The examples assume an integration layer API lives at `https://example.org/` and uses version `1`. A real integration layer uses its own domain and may use a different version.
- Path identifiers in the examples are readable slugs, such as `persons/painters` in `https://example.org/v1/collections/persons/painters`. This makes the examples easier to understand. A real integration layer may use other path identifiers, such as UUIDs.
