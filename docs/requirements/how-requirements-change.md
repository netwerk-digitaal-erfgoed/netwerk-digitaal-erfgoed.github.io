---
sidebar_position: 2
---

# How requirements change

:::warning Draft

This page is a draft for discussion.

:::

NDE’s requirements change as the network learns what works.
This page describes how they change, so publishers who conform today know what to expect.
It applies to every NDE spec.
The parts about warnings and SHACL apply to the specs that validate data with SHACL shapes: the [Schema.org Application Profile](https://docs.nde.nl/schema-profile/) and the [Requirements for Datasets](https://docs.nde.nl/requirements-datasets/).

## Data that conforms keeps conforming

Within a major version, data that conforms to a spec keeps conforming to every later version with the same major number.
A change that would make previously valid data fail is a breaking change, and it waits for the next major version.
[?: SCHEMA-AP-NDE makes this promise in its 1.0.0 changelog; the Requirements for Datasets and the other specs don’t state it yet.]

“Breaking” is defined from the publisher’s side.
A change that accepts more than before, such as a wider range of dates, is not breaking, even if a consumer has to handle new values.
Consumers should expect a spec to accept more over time; publishers can rely on it not to accept less.

Relaxing a rule, adding an optional property and clarifying the text can happen in any minor or patch release.

## New requirements are announced as warnings first

A new requirement that existing data would fail doesn’t start as an error.
It starts as a warning (`sh:Warning`) and carries an `nde:futureChange` that names the version in which it becomes a violation:

```turtle
[
    sh:path schema:contentUrl ;
    sh:nodeKind sh:IRI ;
    sh:severity sh:Warning ;
    nde:futureChange [
        nde:version "2.0" ;
        sh:severity sh:Violation ;
    ] ;
]
```

So publishers see a requirement coming in their validation results before it is enforced, and tools can read from the shapes which warnings will become errors.

Only violations (`sh:Violation`) make data invalid.
Warnings and informational results (`sh:Info`) never do.
[?: SCHEMA-AP-NDE says data with only warnings “still conforms”; the Dataset Register keeps `sh:conforms false` in that case and calls the data valid, see [dataset-register#1801](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1801). Align the wording before publishing.]

## One set of shapes, not one per version

A spec publishes a single set of SHACL shapes, which includes the announced changes.
There are no separate shapes per version that publishers opt into.

Versioned shapes were proposed in [dataset-register#1801](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1801).
We chose against them because publishers would see a future requirement only after choosing to validate against the next version, which is exactly the advance notice that warnings give them for free.

## Discussed in

[dataset-register#1416](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1416),
[dataset-register#1801](https://github.com/netwerk-digitaal-erfgoed/dataset-register/issues/1801),
[schema-profile#184](https://github.com/netwerk-digitaal-erfgoed/schema-profile/issues/184),
[schema-profile#193](https://github.com/netwerk-digitaal-erfgoed/schema-profile/pull/193).
