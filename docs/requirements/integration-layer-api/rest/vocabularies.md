---
slug: /integration-layer-api/rest/vocabularies
sidebar_position: 4
---

# Vocabularies

## Introduction

A vocabulary is a set of types and properties with precise definitions. Every integration layer API uses vocabularies to exchange information with presentation layers, making the structure and meaning of that information clear to both sides. For example, the specification defines `Collection` as a type of resource with fixed properties and relationships. A presentation layer and an integration layer can both rely on that definition; without it, each could interpret a collection differently.

The specification provides two kinds of vocabulary: a **core vocabulary** for the resources that integration layers and presentation layers share, and **entity vocabularies** for modelling entities.

## Core vocabulary

The specification defines a **core vocabulary** for the resources it specifies, such as collections and pages. It contains their types and properties, such as the types `Collection` and `Page` and the properties `items` and `name`. It describes the resources that an integration layer and a presentation layer send and receive: their structure and meaning.

The core vocabulary is fixed and independent of integration layers. An integration layer _MUST_ use the types and properties of the core vocabulary where they apply. It _MUST NOT_ redefine their meaning.

The core vocabulary is versioned together with the API specification. Version `v0` is published as a JSON-LD context at `https://docs.nde.nl/integration-layer-api/rest/v0/contexts/core.json`. A new major version gets its own context URI with the matching version.

## Entity vocabulary

The specification defines **entity vocabularies** for modelling [entities](entities.md): identifiable things relevant to heritage, such as a painting, a person or a place. An entity vocabulary depends on the information that an integration layer is about. That information may differ between integration layers. For example, an integration layer about archival documents may need a different entity vocabulary than an integration layer about works of art.

The specification currently focuses on one **basic entity vocabulary**, based on the [Schema.org Application Profile for NDE](https://docs.nde.nl/schema-profile/). Other, more specialised entity vocabularies may follow. The basic entity vocabulary is optional. An integration layer _MAY_ use it if it serves its information and its presentation layers. An integration layer _MAY_ also define its [own entity vocabulary](#custom-vocabulary) instead.

The basic entity vocabulary is versioned together with the API specification. Version `v0` of the vocabulary is published as a JSON-LD context at `https://docs.nde.nl/integration-layer-api/rest/v0/contexts/entities/basic.json`. A new major version gets its own context URI with the matching version.

## Custom vocabulary

If the core vocabulary or the basic entity vocabulary of this specification do not suffice, the integration layer _MAY_ define its own **custom vocabulary**. It can:

- extend the core vocabulary, for example with a specialised collection type;
- extend the basic entity vocabulary, for example with an extra entity type or property;
- define one or more new entity vocabularies.

:::note To do: expand this section

:::
