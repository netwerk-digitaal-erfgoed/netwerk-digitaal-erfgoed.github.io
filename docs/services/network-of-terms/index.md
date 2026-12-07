---
sidebar_position: 1
---

# Network of Terms

The Network of Terms is a **search engine for finding [terms](/glossary.md#term)** in terminology sources (such as thesauri, classification
systems and reference lists).

Given a textual search query, the Network of Terms searches one or more [terminology sources](../../glossary.md#terminology-source) in
**real-time** and returns matching terms, including their labels and URIs. The Network of Terms offers a **simple search
interface**, **handles errors** gracefully in case a source does not respond well and **harmonizes the results** to the
SKOS data model.

The Network of Terms is intended for [collection managers](../../glossary.md#collection-manager) that want to improve the findability of their
information by assigning terms from terminology sources that are used by the institutions in
the [Dutch Digital Heritage Network](https://netwerkdigitaalerfgoed.nl). Information managers use the Network of Terms
in their [collection management system](../../glossary.md#collection-management-system).

Schematically, the collection management system sends out a single query to the Network of Terms, which gets translated to a set
of queries that is appropriate for each terminology source. The terms matching the query are harmonized to SKOS and
returned to the collection management system where information managers can evaluate the results and link their
data to the terms:

```mermaid
flowchart TD
  crs(Collection registration systems)
  not(Network of Terms)
  ts1("Terminology source 1"):::ts
  ts2("Terminology source 2"):::ts

  style not fill:#D5E8D4,stroke:#82B366
  style crs fill:#FFF2CC,stroke:#D6B656  
  classDef ts fill:#DAE8FC,stroke:#6C8EBF;
  
  crs -- search query ---> not
  not -. search results -.-> crs
   
  not -- search query ---> ts1
  ts1 -. search results -.-> not
  
  not -- search query ---> ts2
  ts2 -. search results -.-> not
```

## Find terms

If you just want to search the Network of Terms using a web interface, have a look at our
[demonstrator](https://termennetwerk.netwerkdigitaalerfgoed.nl), a web interface on top of the
[GraphQL API](graphql.md).

## APIs

* [GraphQL](graphql.md) is the primary API for searching one or more terminology sources from a query string and retrieving harmonized SKOS results.
* [Reconciliation](reconciliation.md) for matching textual strings in your data against terms, typically used from [OpenRefine](https://openrefine.org) to clean up and link data in bulk. 

## Service announcements

We announce disruptions and planned maintenance on the [NDE status page](https://status.netwerkdigitaalerfgoed.nl),
and the demonstrator shows them as a banner. To show them in your own application, fetch:

```
GET https://status-announcements.netwerkdigitaalerfgoed.nl/announcements?service=TN
```

The response lists the current announcements for the Network of Terms; it is empty when there are none:

```json
[
  {
    "id": 12345,
    "title": "Zoeken in de AAT werkt niet",
    "content": "De AAT is onbereikbaar.\nWe zoeken het uit.",
    "kind": "issue"
  }
]
```

`kind` is `issue`, `maintenance` or `info`. Show `content` as plain text and keep its line breaks. Any website may fetch
announcements from the browser, and the response can be cached for a minute.

## Source code

The Network of Terms is open source software, available [on GitHub](https://github.com/netwerk-digitaal-erfgoed/network-of-terms).

These docs cover **using** the Network of Terms: the GraphQL and Reconciliation APIs, the demonstrator, and the list of available terminology sources. For **running, hosting or extending** the software – install steps, environment variables, the catalog data model, query authoring and the test suite – see the [`network-of-terms` repository README](https://github.com/netwerk-digitaal-erfgoed/network-of-terms#readme) and the README of each package under it.
