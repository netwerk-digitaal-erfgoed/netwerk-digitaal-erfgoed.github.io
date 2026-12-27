---
sidebar_position: 3
slug: /integration-layer-api
---

# Integration Layer API specification

:::warning Work in progress

This document is for illustration and discussion only. It has no official standing.

:::

## Introduction

This document defines the API specification for the exchange of heritage information between integration layers and presentation layers within the [Dutch Digital Heritage Network](https://netwerkdigitaalerfgoed.nl/) (NDE). It defines the rules, data models and endpoints for the most important interactions between the two.

The interactions are based on the [Gedragsprofielen digitaal erfgoed](https://zenodo.org/records/14938780) (in Dutch), which describes how users behave in presentation layers and what this means for the functionalities those layers need to offer. They go in two directions. A presentation layer can request information from an integration layer, for example heritage information from data providers. It can also provide information to an integration layer, for example user-generated content from its users. This version covers requesting information ('reading'). It does not yet cover providing information ('writing'); a future version will cover that as well.

This is a **reference specification**, not the specification of a single API. Each integration layer turns it into its own API specification for its own API, with its own goal.

The specification is divided into two sub specifications: one for [REST](/integration-layer-api/rest) and one for [GraphQL](/integration-layer-api/graphql). An integration layer can choose which sub specification it follows. At this stage the focus is on REST: it is a common and well-established protocol for exchanging information, known to many developers and supported by many tools. The GraphQL specification has not been developed yet: its pages are a placeholder for a future version. A future version may add other sub specifications if presentation layers need other API protocols.

Following the specification helps both kinds of developer. Integration layer developers can build an integration layer API more easily — they can follow the specification instead of designing their own. Presentation layer developers can build a presentation layer once and reuse it with any integration layer that follows the same specification, reducing the need for custom integrations.

## Definitions

1. An **integration layer** integrates heritage information from multiple data providers and exposes it through an API for use by one or more presentation layers.
2. A **presentation layer** uses heritage information from integration layers and makes it accessible to end users, e.g. via websites or mobile apps.

## Design principles

The specification follows these principles:

1. **Make heritage information easy to use in presentation layers**. The NDE wants digital heritage to be more accessible to end users. To support that goal, the specification helps presentation layers use heritage information more easily in their user-facing applications. It defines functionality that presentation layers need, such as simple and advanced search, facets and suggestions for autocompletion. It is not meant for use by applications that are not presentation layers, such as applications that harvest or synchronise data and need exports or incremental updates.
2. **Stay agnostic about the implementation**. The specification is an abstraction over the underlying data stores, query languages and technologies that integration layers use internally. It defines a standard API, but does not prescribe how an integration layer implements that API. Integration layers differ in their data stores and software, and a presentation layer must be able to rely on the same API regardless of those choices.
3. **Support different levels of complexity**. The specification is meant for both straightforward integration and presentation layers with a few functions, small amounts of data, a single language and standard vocabularies, and complex integration and presentation layers with rich functions, large amounts of data, multiple languages and custom vocabularies. Functionality such as search, facets and suggestions is optional; an integration layer can implement only what it needs and add more later.

## Audience

This document is intended for:

1. **Integration layer developers** building APIs that follow this specification.
1. **Presentation layer developers** building generic clients that work across various integration layers.

## Conformance

The keywords _MAY_, _MUST_, _MUST NOT_, _OPTIONAL_, _RECOMMENDED_, _SHOULD_, and _SHOULD NOT_ are to be interpreted as described in [RFC 2119](https://www.ietf.org/rfc/rfc2119.txt), when, and only when, they appear in all capitals, as shown here.

## To do

:::note

- Make a clean separation between the specification of the interface and the behaviour of the integration layer (what it must or should do).
- Include a 'Metamodel Informatiemodellering' (MIM), explaining the information model on which the API is grounded.
- Describe the integration with the IIIF APIs, for interacting with media objects and their metadata. For example:
  - An integration layer should be able to publish its own IIIF collection(s) with manifests from data providers
  - An integration layer should [retrieve and cache media object dimensions](https://github.com/netwerk-digitaal-erfgoed/netwerk-digitaal-erfgoed.github.io/issues/143) from IIIF info.json files from data providers so that presentation layers do not have to request these real-time
- Describe the requirements for authentication (e.g. using API keys or IP address filtering).

:::
