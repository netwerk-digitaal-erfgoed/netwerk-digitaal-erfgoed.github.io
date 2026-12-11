---
sidebar_position: 1
toc_max_heading_level: 2
---

# Modelling principles for linked data

:::warning Draft

This page is a draft for discussion.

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
- *Accept the level-specific EDTF datatypes.*
  The argument: next to the general `edtf:EDTF`, the Library of Congress defines one datatype per EDTF level, which states the level a value uses.
  The profile already limits every EDTF value to Levels 0 and 1, so the level datatype adds nothing a consumer can use.
  It would make publishers work out the level of each value, and consumers recognise several IRIs for one kind of date.
  In the [Dataset Knowledge Graph](https://github.com/netwerk-digitaal-erfgoed/dataset-knowledge-graph), 45 datasets use `edtf:EDTF` and none use a level datatype.

### Implications

Both specs require links as IRIs ([Links are IRIs](#links-are-iris)).
SCHEMA-AP-NDE also allows only the `https://schema.org/` namespace, one title per language, `creator` for everyone who had a role in making a work, and `edtf:EDTF` as the only datatype for EDTF dates.
New properties are judged on the same ground: the profile’s [contribution criteria](https://github.com/netwerk-digitaal-erfgoed/schema-profile/blob/main/CONTRIBUTING.md#4-offers-convergence-value) ask whether a property makes datasets converge.

### Discussed in

[schema-profile#26](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/26),
[schema-profile#55](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/55),
[schema-profile#171](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/171),
[schema-profile#311](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/311),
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
NDE’s JSON-LD contexts declare `contentUrl` and `license` as `"@type": "@id"`, so a URL written as a JSON string is read as an IRI.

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

**In short.**
To let consumers link to data and merge it over time, we require IRIs over identifier literals and blank nodes, accepting that publishers must mint IRIs and keep them stable.

### Rationale

An IRI identifies a resource everywhere.
An `identifier` literal means something only inside the source system.

Two IRIs for one thing look like two things.
So use the IRI the issuer uses in its own RDF: `http://creativecommons.org/licenses/by/4.0/`, not the `https://` address of its web page.

Persistent doesn’t require a PID scheme.
Beeld & Geluid’s URN:NBN resolves only to an HTML page, so its records keep their IRIs on `data.beeldengeluid.nl` and give the PID as an `identifier` ([schema-profile#27](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/27)).

### Alternatives considered

- *Identify a dataset by its `identifier`.*
  The IRI already identifies the dataset, more reliably than a literal; the Requirements for Datasets don’t require an `identifier` ([dataset-register#1206](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1206)).
- *Identify an organisation by its homepage.*
  Still allowed, but the weakest option: a homepage moves when the organisation rebuilds its website.
  The address of the collection software or its supplier is not allowed ([dataset-register#2385](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/2385)).

### Implications

- SCHEMA-AP-NDE: every record has an IRI; from version 2.0, so does a standalone `Person`, `Organization` or `Place`.
  Schema.org terms use `https://` from version 2.0; Creative Commons and rightsstatements.org URIs use `http://`.
- Requirements for Datasets: every dataset has an IRI, and every catalog from version 2.0; [Organization IRI](https://docs.nde.nl/requirements-datasets/#organization-iri).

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

**In short.**
To keep consumers simple, we ask publishers to state what could be derived, over relying on inference or dereferencing, accepting some redundancy.

### Rationale

Consumers query with SPARQL or read JSON; no NDE consumer we know of runs a reasoner.
A query for `schema:CreativeWork` misses a `schema:Painting` unless the data states both types.
Schema.org’s JSON-LD context doesn’t even contain the `rdfs:subClassOf` statements needed to infer it ([schema-profile#31](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/31)).

The same goes for lookups: a term carries its own `name`, so a consumer can display, index and search it without dereferencing its URI ([schema-profile#228](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/228)).
This holds for everything a record references, not only terms.
The response at a record’s URI contains its terms, creators, places and media, each with the properties the profile requires, such as a type and a `name` or a `contentUrl` and `license`.
The rest of their description may stay at their own URIs.
A record from LDmax that left these to its linked ARKs gave 12 violations as served, and a viewer that doesn’t follow links showed URIs instead of names, and no image ([schema-profile#310](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/310)).

Comparable standards embed a minimum too, though most ask for less on references.
IIIF Presentation 3 requires an `id` and `type` on every reference, and a `label` on some, such as a Manifest in a Collection.
Linked Art requires an `id` and `type` and recommends a `_label`.
For media, IIIF, Linked Art and Europeana all embed a short description, such as the URL and format, and link to the content.

### Alternatives considered

- *Rely on RDF inference.*
  The argument: `Painting` is already a subclass of `CreativeWork`, so stating both is redundant ([schema-profile#31](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/31)).
  It is, for a consumer that infers.
  The redundancy costs the publisher one type; inference costs every consumer a reasoner and an ontology.
- *Rely on dereferencing.*
  The argument: the URIs a record links to resolve, so a consumer can follow its nose to the labels and media, as linked data intends ([schema-profile#228](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/228), [schema-profile#310](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/310)).
  It works, but every consumer pays a request per link for every record, and the label is gone when the other server is down.
  Following one creator in the LDmax record returned 114 lines, mostly links from about a hundred other works, to get one name.
  A vendor that changes its serializer once spares all of that.
  Europeana does dereference bare URIs itself, but only for vocabularies it supports, never a provider’s own URIs.

### Implications

SCHEMA-AP-NDE: `CreativeWork` next to a subclass such as `Painting`, `MediaObject` next to `ImageObject`, `Place` next to `City` (warnings until version 2.0); a `name` on every term; uncertain dates typed `edtf:EDTF`, so consumers know which parser to use; referenced nodes in the response at a record’s URI ([Publication levels](https://docs.nde.nl/schema-profile/#publication-levels), required from version 2.0).

### Discussed in

[schema-profile#31](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/31),
[schema-profile#135](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/135),
[schema-profile#228](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/228),
[schema-profile#252](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/252),
[schema-profile#310](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/310).

## Don’t make claims about resources you don’t own {#own-claims}

**Principle.**
Describe your own resources; refer to someone else’s resource without adding statements to it.

**In short.**
To keep merged data correct, we put a dataset’s label for a term on a node of its own that points to the term with `sameAs`, over stating it on the term’s IRI, accepting an extra node.

### Rationale

Collection systems such as Atlantis override a term’s label: singular instead of plural, or a wording for their website ([schema-profile#60](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/60)).
Stated on the AAT IRI, those labels collide when records from several datasets are merged, and the term ends up with a Dutch name per dataset.
On a node of its own, the label belongs to the dataset.
That node can also point to several equivalent terms, such as the AAT and Wikidata, while the property keeps one value per material.

### Alternatives considered

- *Link to the term’s IRI directly.*
  The argument: it is simpler, and the shapes already accept it, because they can’t tell a vocabulary’s IRI from a local one ([schema-profile#223](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/223), still open).
  But the dataset’s label then becomes a statement about the AAT term.
  Merge two datasets and the term has both labels, with no way to tell which dataset gave which.

### Implications

SCHEMA-AP-NDE, [Reference terms](https://docs.nde.nl/schema-profile/#reference-terms): the referencing node is typed with the most specific class, such as `Person` or `DefinedTerm`, and links to the term with `sameAs` ([schema-profile#217](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/217)).
A node may have its own IRI, for example from an internal thesaurus.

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

## Say what you know {#say-what-you-know}

**Principle.**
Don’t drop data, invent it or make it less precise to fit a shape.

**In short.**
To keep data true, the specs accept what the publisher knows, such as a term without a URI or an uncertain date, over demanding a complete or exact value, accepting that consumers must handle partial values.

### Rationale

A shape that demands more than the source has makes publishers fill the gap.
One publisher added a dummy URI to a genre to pass validation ([schema-profile#136](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/136)).
Reducing an uncertain date to a year changes its meaning: `1980` for “1980–1985” asserts 1980.
RKDartists gives Rembrandt’s birth as `1606-07-15/1607`; 7% of its 290,000 birth and death dates are intervals ([schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206)).
A consumer can see that a value is missing, but not that it is wrong.

### Implications

SCHEMA-AP-NDE: `sameAs` on a term only when a URI is known; dates in EDTF when uncertain ([schema-profile#252](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/252)); a measurement’s dimension and unit as labels when the source has no terms ([schema-profile#246](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/246)).

One exception: `sdDatePublished` is required, although a platform without change dates may fill in today’s date.
Aggregators need it to harvest changes, and collection systems that serve OAI-PMH already keep one ([schema-profile#147](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/147)).

### Discussed in

[schema-profile#136](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/136),
[schema-profile#147](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/147),
[schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206),
[schema-profile#252](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/252).

## Text for people, structured values for software {#text-and-structure}

**Principle.**
Where one property can’t serve both, give people a text to read and software a strictly structured value.

**In short.**
To keep structured values usable, we keep them strict and give the source’s wording a place of its own, over loosening them, accepting that some data is given twice.

### Rationale

A numeric `value` lets a consumer sort, filter and convert units.
Allowing `"ca. 17"` or `"46,5"` there breaks all three.
The wording still matters to people, so `size` takes a text as found in the source, next to an optional `QuantitativeValue` per dimension ([schema-profile#286](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/286)).

### Alternatives considered

- *Allow text in structured values.*
  The argument: moving “ca. 17” into a text loses what is known, that it is a width in millimetres ([schema-profile#286](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/286)).
  Partly accepted: a measurement may now give its dimension and unit as labels ([schema-profile#246](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/246)).
  The value stays numeric.
- *Add a free-text date such as `temporal`.*
  The argument: sources say “circa 1665” or “16e eeuw”, and changing that outside the source is unwanted ([schema-profile#204](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/204), still open).
  Consumers would face `ca. 1999`, `circa 1999` and `tiende eeuw` for the same idea.
  It may be used, outside the profile.

### Implications

SCHEMA-AP-NDE: [size](https://docs.nde.nl/schema-profile/#CreativeWork-size) as text plus `QuantitativeValue`; dates as ISO 8601 or EDTF only.

### Discussed in

[schema-profile#204](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/204),
[schema-profile#246](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/246),
[schema-profile#286](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/286).

## Reuse established standards {#reuse-standards}

**Principle.**
Follow Schema.org’s domains and ranges, DCAT-AP-NL and the W3C alignment between them before coining anything, and say so where the specs deviate.

**In short.**
To make NDE data work outside the network, we reuse existing properties over defining our own, accepting their gaps.

### Rationale

Data in standard vocabularies works in Google Dataset Search and DCAT catalogs without a mapping for NDE.
The Dataset Register converts every Schema.org description to DCAT-AP-NL, so a property without a DCAT counterpart has nowhere to go: that is why the requirements have no `funder` ([dataset-register#1175](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1175)).
Where the W3C maps one vocabulary to the other, the Register follows, such as `schema:about` to `dcat:theme` ([dataset-register#1858](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1858)).
Where a format exists, the profile uses it, such as EDTF for uncertain dates ([schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206)).

### Alternatives considered

- *Use `height`, `width` and `depth` for dimensions.*
  The argument: the source has them as separate fields ([schema-profile#167](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/167)).
  Schema.org defines them on `VisualArtwork`, not on `CreativeWork`.
  The profile uses `size`, which Schema.org allows on any `CreativeWork` with a `QuantitativeValue`.

### Implications

The Requirements for Datasets require an IRI for every catalog, where DCAT only recommends one.

### Discussed in

[schema-profile#167](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/167),
[schema-profile#206](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/206),
[dataset-register#1175](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1175),
[dataset-register#1858](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1858).

## A thin shared floor {#thin-floor}

**Principle.**
Require little, so that many can publish; carry the rest in optional properties, open shapes and domain models alongside.

**In short.**
To let every collection publish, we keep the required set small and the shapes open, over a complete model, accepting that consumers get less from some datasets.

### Rationale

A requirement that a collection can’t meet keeps its data out of the network.
Shapes are open, so extra properties pass validation.
Domain models such as Linked Art and BIBFRAME can be combined with the profile, with their classes in `@type` ([schema-profile#290](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/290)).

### Alternatives considered

- *Add the properties publishers might need.*
  A property is added when publishers need it ([schema-profile#3](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/3)) and when it makes datasets converge (the [contribution criteria](https://github.com/netwerk-digitaal-erfgoed/schema-profile/blob/main/CONTRIBUTING.md#4-offers-convergence-value)).

### Implications

SCHEMA-AP-NDE: a few required properties per class; [Combined](https://docs.nde.nl/schema-profile/#combined) for domain models.
Requirements for Datasets: no keywords.

### Discussed in

[schema-profile#3](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/3),
[schema-profile#171](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/171),
[schema-profile#290](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/290),
[dataset-register#1412](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1412).

## SHACL results explain themselves {#validation}

**Principle.**
Every SHACL validation result says what is wrong and what to do, in Dutch and English, and the shapes run in any SHACL processor.

**In short.**
To let publishers fix their data without help, we write an `sh:message` for every constraint and report every result at the top level, over compact shapes, accepting more and smaller shapes.

### Rationale

Both specs publish SHACL shapes, and publishers read their results in the Dataset Register and LDMax’s dashboard, not next to the spec.
A result without its own `sh:message` shows only the processor’s generic text ([schema-profile#277](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/277)).
A shape that checks several things reports one failure for all of them; a shape per check says which one failed ([dataset-register#1656](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1656)).

### Alternatives considered

- *Nest shapes and report the cause in `sh:detail`.*
  Not every processor fills it in: Apache Jena 5.6 and 6.0 don’t, so a Jena user would see “must have a valid publisher” without the reason ([dataset-register#1830](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1830)).

### Implications

Both specs: one property shape per failure mode; no results hidden in `sh:detail`.

### Discussed in

[schema-profile#209](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/209),
[schema-profile#277](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/277),
[dataset-register#1656](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1656),
[dataset-register#1830](https://github.com/netwerk-digitaal-erfgoed/dataset-register/pull/1830).
