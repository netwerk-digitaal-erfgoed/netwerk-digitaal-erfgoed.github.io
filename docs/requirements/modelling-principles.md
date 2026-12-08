---
sidebar_position: 1
toc_max_heading_level: 2
---

# Modelling principles for linked data

:::warning Draft

Three principles are written out in full: [One form per meaning](#one-form), [Links are IRIs](#links-are-iris) and [The publisher resolves ambiguity](#publisher-resolves-ambiguity).
The others only state the principle and where it was discussed.

:::

NDE’s requirements for linked data tell you what to publish.
This page explains why.
It collects the principles behind the rules in the [Schema.org Application Profile](https://docs.nde.nl/schema-profile/) (SCHEMA-AP-NDE) and the [Requirements for Datasets](https://docs.nde.nl/requirements-datasets/), so that each spec can state a rule briefly and link here for the reasoning.

This page is informative: the specs hold the rules.
If you only want to produce valid data, you don’t need to read this page.
Read it when a rule surprises you, or when you want to propose a change: an argument that answers the reasoning here is the one most likely to change a rule.
How requirements are introduced and tightened over time is described in [How requirements change](how-requirements-change.md).

Each principle has the same parts:

- **Principle**: the rule of thumb, in one sentence.
- **In short**: what we chose, over what, and what it costs.
- **Rationale**: why.
- **Alternatives considered**: the alternatives that were proposed, with the argument for each and why we chose otherwise.
- **Implications**: where the specs apply the principle.
- **Discussed in**: the discussions that led to it.

## One form per meaning {#one-form}

**Principle.**
Where RDF allows several ways to say the same thing, the specs choose one.

**In short.**
To let consumers rely on a single, predictable form, we choose one representation per meaning over multiple valid RDF variants, accepting that some publishers must change mappings that were valid RDF.

### Rationale

A consumer writes a query, a mapping or a user interface once and runs it against every dataset in the network.
Each additional form of the same value adds a branch to all of them, and a consumer who misses a branch loses data without noticing.
This is not hypothetical: in the [Dataset Knowledge Graph](https://github.com/netwerk-digitaal-erfgoed/dataset-knowledge-graph), `schema:contentUrl` is an IRI in 36 of 152 datasets, an `xsd:string` in 75 and an `xsd:anyURI` in 41.
A publisher adapts its mapping once; every consumer would have to handle the variants for as long as they exist.

A profile is the place to make that choice.
Schema.org and RDF are deliberately permissive, so that anyone can say anything.
An application profile narrows them down, so that data from different publishers can be used together.

### Alternatives considered

- *Accept every form that is valid RDF and valid Schema.org.*
  The argument: the data is valid RDF ([ldmax-feedback#14](https://github.com/mightymax/ldmax-feedback/issues/14)), so the profile should have to show why a restriction makes the data easier to use, not the publisher why it shouldn’t apply ([ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17)).
  We accept that burden; this page is how we carry it.
  But validity can’t settle the question: both forms are valid, and a profile exists to pick one of them.
- *Let consumers normalise.*
  The argument: a front-end developer or anyone who knows SPARQL can easily select one of several values ([ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17)).
  It is trivial once, for one consumer.
  The Dataset Register does normalise some values when it loads a dataset description, for example literal license URLs, but every other consumer would have to repeat that work, and each would do it slightly differently.
- *Choose for convenience rather than for linked data.*
  The argument: linked data isn’t meant to be as easy as possible, and some restrictions seem to serve the Dataset Register’s display more than the quality of the data ([ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17)).
  The choices stay within linked data: the data keeps its IRIs and its vocabulary.
  What goes is the variation between publishers.
  The Dataset Register is one of the consumers that benefits, not the reason for the choices.

### Implications

Both specs require links as IRIs ([Links are IRIs](#links-are-iris)).
SCHEMA-AP-NDE also allows only the `https://schema.org/` namespace, one title per language and `creator` for everyone who had a role in making a work.
New properties are judged on the same ground: the profile’s [contribution criteria](https://github.com/netwerk-digitaal-erfgoed/schema-profile/blob/main/CONTRIBUTING.md#4-offers-convergence-value) ask whether a property makes datasets converge.

### Discussed in

[schema-profile#26](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/26),
[schema-profile#55](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/55),
[schema-profile#171](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/171),
[ldmax-feedback#14](https://github.com/mightymax/ldmax-feedback/issues/14),
[ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17).

## Links are IRIs {#links-are-iris}

**Principle.**
A value that refers to a resource on the web is an IRI, not a literal.
Use a literal, such as an `xsd:string` or `xsd:anyURI`, only where the URI itself is the data, as in an identifier or a namespace.

**In short.**
To give consumers one form for links, we chose IRIs over `xsd:anyURI` and string literals, accepting that publishers who model URLs as strings must change their mappings.

### Rationale

An application of [One form per meaning](#one-form): RDF allows both, so consumers would otherwise have to handle both.
IRIs are what established vocabularies use for links: DCAT, Dublin Core, FOAF, SKOS, VoID, BIBFRAME, IIIF, Linked Art and Wikidata.
Two of them enforce it: Europeana’s ingestion schema requires `rdf:resource` on `edm:isShownBy` and `edm:object`, and the DCAT-AP shapes require an IRI on `dcat:downloadURL`.
Schema.org treats these values as links too: in Microdata and RDFa, `<img itemprop="thumbnailUrl" src="…">` produces an IRI.
Its JSON-LD context declared `contentUrl` and `license` as `"@type": "@id"` until release 30.1 dropped all type coercions; NDE’s contexts keep them.

An IRI is also a node in the graph: other data can link to it and say things about it.
A license shows why that matters.
As an IRI, `<http://creativecommons.org/licenses/by/4.0/>` is the same resource in every dataset that uses it, so its name, its version and what it permits can be described once, and every dataset that points to it shares that description.
As a literal, it is a string that looks like a URL: nothing can be said about it, and every consumer has to recognise it as a license on its own.
A literal can’t be the subject of a statement, so a link given as a literal is a dead end.

### Alternatives considered

- *Use `xsd:anyURI` literals for URLs that don’t return linked data.*
  The argument: a download link is an ordinary URL that usually has no linked data behind it, so it needn’t be an IRI ([dataset-register#1366](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1366)).
  An IRI doesn’t have to return RDF.
  `dcat:downloadURL` points at a file and is still an IRI, in DCAT and in DCAT-AP.
- *Treat a license as a URL rather than an IRI.*
  The argument: a Creative Commons license is a URL, usually given as an `xsd:anyURI` literal, rather than an IRI in the RDF sense ([dataset-register#1867](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1867)).
  A license IRI identifies the license itself, not a web page about it, and both DCAT and DCAT-AP require an IRI for it.

Both specs went the other way for a while and came back.
The profile typed media URLs as `xsd:anyURI` ([schema-profile#69](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/69)) before returning to IRIs.
The dataset requirements made `xsd:anyURI` the target for version 2.0 ([dataset-register#1713](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1713)) before [dataset-register#1854](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1854) reverted it.

### Implications

- SCHEMA-AP-NDE, [Links](https://docs.nde.nl/schema-profile/#links): `contentUrl`, `thumbnailUrl`, `license`, `sameAs` and `isPartOf`.
- Requirements for Datasets: `license`, `includedInDataCatalog`, `spatialCoverage`, `mainEntityOfPage`, `usageInfo` and others.
  A literal `contentUrl` is a warning today and becomes a violation in version 2.0.

### Discussed in

[schema-profile#257](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/257),
[ldmax-feedback#14](https://github.com/mightymax/ldmax-feedback/issues/14),
[dataset-register#1366](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1366),
[dataset-register#1854](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1854),
[dataset-register#1867](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1867).

## Identify with persistent HTTP IRIs, in their canonical form {#persistent-iris}

**Principle.**
Identify records, datasets and organisations with persistent, resolvable HTTP IRIs, and refer to other resources by the IRI their issuer publishes.

### Discussed in

[dataset-register#1206](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1206),
[dataset-register#1102](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1102),
[dataset-register#2385](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/2385),
[dataset-register#2303](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/2303),
[schema-profile#27](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/27),
[schema-profile#274](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/274),
[schema-profile#291](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/291).

## State it; don’t make consumers infer it {#state-it}

**Principle.**
Give consumers the meaning in the data itself, so they don’t need a reasoner, a lookup or a parser to get it.

### Discussed in

[schema-profile#31](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/31),
[schema-profile#135](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/135),
[schema-profile#228](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/228),
[schema-profile#252](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/252).

## Don’t make claims about resources you don’t own {#own-claims}

**Principle.**
Describe your own resources; refer to someone else’s resource without adding statements to it.

### Discussed in

[schema-profile#60](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/60),
[schema-profile#217](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/217),
[schema-profile#223](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/223) (open).

## The publisher resolves ambiguity {#publisher-resolves-ambiguity}

**Principle.**
When the source data is ambiguous, the publisher decides, not the consumer.

**In short.**
To spare every consumer a guess, we ask the publisher to choose, for example the main title or the creator, over passing the ambiguity on, accepting that the publisher must sometimes make a choice the source system doesn’t record.

### Rationale

A consumer that shows a work needs one title per language: in a search result, on a card, when sorting.
RDF values form an unordered set, so given two Dutch titles, a consumer can only pick one at random, and the pick can change every time the data is rebuilt.
The publisher is the only party that can see the source, so it can choose best.

The same goes for roles.
Whether an illustrator is a creator or a contributor depends on the work and the collection.
A consumer reading data from hundreds of collections can’t make that call for each of them.

### Alternatives considered

- *Publish all values and let consumers choose.*
  The argument: if the source system doesn’t rank the titles, the published data shouldn’t either, so a random pick by the consumer is acceptable ([ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17)).
  A consumer facing the same ambiguity is worse off than the publisher, because it knows less about the source.
- *Don’t make distinctions the source doesn’t make.*
  The argument: choosing a main title adds a distinction the collection owner never made ([ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17)), and the profile shouldn’t make publishers assert relations the source metadata doesn’t support ([schema-profile#55](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/55)).
  This is the strongest objection, and it is partly right: the best place for the distinction is the source system.
  But leaving it out of the data doesn’t make it go away; it moves the choice to every consumer.
  Where the source doesn’t record a preference, the publisher’s choice is at least made once, by someone who can see the record, and it stays the same between rebuilds.
- *Use the most generic property, or qualify it with a role.*
  The argument: since the source doesn’t say which roles count as creator, use `schema:contributor` with a `schema:Role` ([schema-profile#55](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/55)).
  A role still has to be attached through either `creator` or `contributor`, so it doesn’t remove the choice.
  The profile instead defines `creator` as anyone who had a role in making the work, so publishers can always use it.
  Qualified roles may still go on `contributor`, outside the profile.

### Implications

- SCHEMA-AP-NDE: one `name` per language on every class, and one `description`, `abstract` and `text` per language (a warning until version 2.0).
  Other titles go on another property, such as `alternativeHeadline`.
- SCHEMA-AP-NDE: `creator` for everyone who had a role in making the work, as flat values without `schema:Role`.

### Discussed in

[schema-profile#55](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/55),
[schema-profile#291](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/291),
[ldmax-feedback#17](https://github.com/mightymax/ldmax-feedback/issues/17).

## Say what you know, at the precision you know it {#precision}

**Principle.**
Don’t drop data, invent it or make it less precise to fit a shape.

### Discussed in

[schema-profile#136](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/136),
[schema-profile#147](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/147),
[schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206),
[schema-profile#252](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/252).

## Text for people, structured values for software {#text-and-structure}

**Principle.**
Where one property can’t serve both, give people a text to read and software a strictly structured value.

### Discussed in

[schema-profile#204](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/204),
[schema-profile#246](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/246),
[schema-profile#286](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/286),
[dataset-register#1412](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1412).

## Reuse established standards {#reuse-standards}

**Principle.**
Follow Schema.org’s domains and ranges, DCAT-AP-NL and the W3C alignment between them before coining anything, and say so where the specs deviate.

### Discussed in

[schema-profile#167](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/167),
[schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206),
[dataset-register#1175](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1175),
[dataset-register#1858](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1858).

## A thin shared floor {#thin-floor}

**Principle.**
Require little, so that many can publish; carry the rest in optional properties, open shapes and domain models alongside.

### Discussed in

[schema-profile#3](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/3),
[schema-profile#171](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/171),
[schema-profile#290](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/290).

## Validation explains itself {#validation}

**Principle.**
Every validation result says what is wrong and what to do, in Dutch and English, and the shapes run in any SHACL processor.

### Discussed in

[schema-profile#209](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/209),
[schema-profile#277](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/277),
[dataset-register#1656](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1656),
[dataset-register#1830](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1830).
