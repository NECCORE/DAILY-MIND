# DES-004 — Ontology Mapping and Taxonomy Correction

**Version:** 0.1.0  
**Status:** Preliminary conceptual correction  
**Basis:** DES-001, DES-002, DES-003  
**Research date:** 2026-12-03  
**Language:** English

---

## 1. Purpose

This document maps the current Digital Economic Entities (DEE) proposal against established economic and foundational ontologies, then corrects a structural defect in the preliminary taxonomy in DES-002.

The correction is necessary before any formal model or implementation is designed.

## 2. Principal finding

The twelve classes listed in DES-002 are **not twelve homogeneous peer categories**.

They mix different ontological and modelling levels:

- an obligation is a normative or social relationship;
- a claim is a correlative position within a relationship;
- an attestation is an assertion or evidence-bearing record;
- an economic event is an occurrence or transition;
- a settlement position is an accounting representation;
- a unit of account is a measurement convention;
- a lifecycle label such as ACTIVE is a state classification;
- collateral is a security relationship or designated resource;
- ownership/equity is a legally structured economic relationship;
- governance authority is a normative power or institutional role.

Treating all these as equivalent types in one flat taxonomy creates category errors. It also duplicates concepts already developed in economic and foundational ontologies.

**Decision:** DES-002 remains a useful inventory of concepts, but its flat twelve-class taxonomy is not accepted as a valid final ontology. It must be replaced by a layered, typed model.

## 3. Relevant prior ontologies

### 3.1 REA — Resource, Event, Agent

REA models economic phenomena through core concepts including:
- economic resources;
- economic events;
- economic agents;
- duality relationships;
- stock-flow relationships;
- control relationships;
- responsibility relationships;
- later extensions including commitments, reciprocal relationships, and types.

REA is not simply a chart of accounts. It provides a conceptual model of economic events and exchanges among agents involving resources.

**Source:** UN/CEFACT REA overview, https://unece.org/DAM/cefact/umm/UMM_userguide_220606.pdf

**Implication:** DES must not claim novelty for modelling resources, events, agents, and resource flows as separate concepts.

### 3.2 COFRIS — Core Ontology for Financial Reporting Information Systems

COFRIS extends the economic-exchange modelling discussion with concepts relevant to financial reporting. The reviewed literature describes economic resources, resource flows, affected resource stocks, commitments/obligations, incremental fulfillment, and economic claims.

A particularly important point is that economic claims are not merely arbitrary balances. In the discussed model, claims are material relationships arising from incomplete exchanges and are connected to conditional or unconditional obligations and their fulfillment.

The 2020 Shared Ledger Accounting paper treats economic exchange as an evolving relationship rather than an isolated event.

The 2023 consolidation paper compares COFRIS with REA, REA2, OntoREA, ATE, UFO, OntoUML, and accounting frameworks. It also discusses the conceptual treatment of economic claims, commitments, and fulfillment.

**Sources:**
- Weigand, Blums, de Kruijff (2020), https://doi.org/10.1016/j.is.2019.101437
- Blums and Weigand (2023), https://doi.org/10.1016/j.datak.2023.102148
- Tilburg University publication record, https://research.tilburguniversity.edu/en/publications/shared-ledger-accounting-implementing-the-economic-exchange-patte-2/

**Implication:** The proposed DEE concepts of economic relationship, claim, obligation, resource, event, valuation, and fulfillment substantially overlap with established research. A new model must show an exact formal difference, not merely rename these concepts.

### 3.3 UFO — Unified Foundational Ontology

UFO provides foundational categories for objects, events, and social/intentional entities. Its extensions include an ontology of events and an ontology of social and intentional aspects.

The OntoUML community describes UFO as the foundational ontology for OntoUML.

**Source:** https://ontouml.org/ufo/

**Implication:** DES should use an established foundational ontology as a comparison baseline. It should not invent new generic distinctions where UFO already provides precise concepts.

### 3.4 OntoUML and relators

OntoUML distinguishes types, roles, phases, events, qualities, quantities, modes, and relators. A relator is an entity that mediates a material relationship between other entities. Examples include employment, enrollment, and commitments.

The OntoUML documentation explicitly treats commitments as material relations mediated by relators.

**Sources:**
- https://ontouml.readthedocs.io/en/latest/
- https://ontouml.readthedocs.io/en/latest/relationships/intro.html
- https://ontouml.org/ufo/glossary/

**Implication:** The DEE idea of an economic position as a relationship between parties is not new at the level of foundational ontology. A possible contribution would have to specify an economically useful formal profile, executable transition semantics, or verification property beyond what existing models provide.

## 4. Corrected conceptual layering

The following is a proposed decomposition of the DES domain. It is a working mapping, not a final OntoUML model.

### Layer A — Participants and resources

Contains the things that participate in economic arrangements:

- person or organization;
- economic agent;
- resource;
- service or capability;
- output or product;
- account or institutional actor, where applicable.

This layer should be mapped to REA agents and resources and to relevant UFO categories.

### Layer B — Economic relationships and normative positions

Contains relationships that establish rights, duties, permissions, restrictions, or powers between participants:

- commitment;
- obligation;
- claim;
- permission or access right;
- governance authority;
- ownership or equity relation;
- security or collateral relation;
- distribution entitlement.

These are not all necessarily the same ontological subtype. Their exact classification must be established against COFRIS, REA extensions, UFO-C, and relevant legal domain models.

### Layer C — Events and transitions

Contains occurrences that create, modify, fulfill, breach, transfer, or terminate relationships:

- contribution performed;
- resource transferred;
- output accepted;
- obligation assumed;
- claim vested;
- settlement performed;
- default occurred;
- dispute opened;
- position corrected;
- relationship terminated.

An event is not the same thing as the relationship it creates or changes.

### Layer D — Assertions, evidence, and verification

Contains records and mechanisms that support claims about participants, resources, events, and relationships:

- attestation;
- credential;
- signature;
- measurement;
- document;
- oracle observation;
- verification result;
- issuer and verifier authority;
- evidence provenance.

A credential or attestation is not the external fact it describes. W3C VC 2.0 explicitly distinguishes credential verification from the truth and acceptance of the claims contained in a credential.

**Source:** https://www.w3.org/TR/vc-data-model-2.0/

### Layer E — Accounting and measurement

Contains quantitative representations and accounting views:

- unit of account;
- quantity;
- balance;
- debit and credit;
- receivable and payable;
- settlement state;
- valuation result;
- price observation;
- reserve or collateral valuation.

These values must not be conflated. A balance is not necessarily a claim; a valuation is not necessarily a price; a price is not necessarily realized value; a settlement record is not proof of external payment.

### Layer F — State and lifecycle

Lifecycle is a state dimension applicable to an entity, relationship, event process, credential, or obligation as appropriate.

Examples include proposed, pending evidence, active, restricted, disputed, partially fulfilled, fulfilled, expired, defaulted, cancelled, and superseded.

These are not peer economic-position classes. Valid states and transitions depend on the type of object or relationship.

## 5. Mapping DES-002 concepts to the corrected layers

| DES-002 concept | Primary conceptual layer | Required correction |
|---|---|---|
| Unit of Account | E — Accounting and measurement | Treat as measurement convention, not economic right |
| Participation Attestation | D — Assertions and evidence | Treat as evidence-bearing assertion about an event |
| Contribution Attestation | D — Assertions and evidence | Separate accepted contribution event from its attestation |
| Access Right | B — Economic relationship | Model the permission, its parties, scope, and conditions |
| Claim | B — Economic relationship | Compare directly with COFRIS/REA claim concepts |
| Obligation | B — Economic relationship | Model commitment, obligation, beneficiary, and fulfillment |
| Settlement Position | E — Accounting and measurement | Link to underlying claims, obligations, and settlement events |
| Right to Distributed Proceeds | B — Economic relationship | Model as an entitlement/claim with vesting and performance conditions |
| Reputation Position | D and E — Evidence and measurement | Separate source events, assertions, methodology, and computed score |
| Governance Authority | B — Normative/institutional relationship | Define authority source, scope, and valid exercise |
| Ownership or Equity Interest | B — Economic/legal relationship | Requires domain-specific legal characterization |
| Collateral or Security Position | B plus A/E | Separate secured relationship, collateral resource, and valuation |

A concept may span layers. The table identifies its primary modelling location, not an exclusive ontological classification.

## 6. Critical distinctions to preserve

### 6.1 Event versus relationship

A contribution event may create, satisfy, or modify a relationship, but the event and the relationship are not identical.

### 6.2 Assertion versus fact

A signed attestation proves, at most, that an identified issuer made an assertion under a specified proof and trust model. It does not independently prove that the asserted external event occurred or that the assertion is economically or legally sufficient.

### 6.3 Obligation versus claim

An obligation is a duty of a party. A claim is a corresponding or otherwise established position of a party entitled to require performance. Their exact correlation and legal status must be modelled, not inferred from a shared balance.

### 6.4 Valuation versus settlement

A valuation estimates an amount under a method and time. Settlement records performance of an obligation. A high valuation does not settle a claim, and settlement does not prove that the original valuation was correct.

### 6.5 Nominal unit versus economic right

A unit is a quantity under a measurement convention. It carries an economic right only when a separate valid relationship gives it that meaning.

### 6.6 Digital state versus external state

A system may correctly record a transition according to its rules while the external event remains false, disputed, unenforceable, or unperformed. The model must represent this uncertainty and the limits of its evidence.

## 7. Candidate formal object

The current DES-001 tuple should not be treated as a final ontology. A more conservative provisional model is a typed graph:

\[
G = (N, R, E, A, Q, M)
\]

where:

- \(N\) — participants, resources, outputs, and other domain objects;
- \(R\) — typed economic and normative relationships;
- \(E\) — events and transitions;
- \(A\) — assertions, attestations, and evidence objects;
- \(Q\) — authority and rule references;
- \(M\) — measurements, accounting values, and valuation observations.

This graph is only a research scaffold. It must be aligned with REA/COFRIS/UFO concepts before its primitives are accepted. It must not be presented as a novel ontology.

### 7.1 Transition record

A transition proposal may be represented as:

\[
\tau = (s, e, a, r, q, s')
\]

where \(s\) is the prior state, \(e\) the event, \(a\) the actor, \(r\) the rule version, \(q\) the required evidence and authority references, and \(s'\) the proposed resulting state.

The model must separately represent:
- technical validation of the record;
- acceptance under the system's governance rules;
- evidence that the external event occurred;
- legal effect under the applicable legal framework.

The existence of a valid \(\tau\) under software rules does not establish all four.

## 8. Candidate research gap — narrowed

After the comparison, the only defensible candidate is a narrower question:

> Can a formally specified, machine-checkable transition profile for economic relationships provide explicit and auditable admissibility conditions across relationship types, evidence, actor authority, rule versions, and linked obligations, while preserving a formal distinction between digital assertion, system acceptance, and external economic/legal truth?

This question is not yet a novelty claim. It must be tested against:
- COFRIS and its competency questions;
- REA and its commitment/claim extensions;
- UFO-C social commitments, claims, and relators;
- OntoUML modelling patterns;
- W3C VC verification and validation;
- formal methods for contracts, state machines, and authorization;
- existing accounting and settlement controls.

If existing models already provide the required semantics and guarantees, the correct result may be an integration profile or implementation guide rather than a new ontology.

## 9. Required next actions

1. Build a term-by-term mapping between DES-001/DES-002 and REA, COFRIS, UFO-C, and OntoUML.
2. Obtain and examine the full 2023 COFRIS consolidation paper and its competency questions, not only abstracts and snippets.
3. Identify which DES concepts are already represented and where mappings are ambiguous.
4. Construct one economic exchange example with two agents, a resource transfer, a reciprocal commitment, partial fulfillment, a claim, and a dispute.
5. Model the same example in REA/COFRIS terminology and in the proposed DES terminology.
6. Compare the two models for expressiveness, assumptions, and transition guarantees.
7. Only then decide whether a separate DES formal model is justified.

## 10. Decision record

- DES-002's flat twelve-class taxonomy is rejected as a final ontology.
- The twelve entries remain an inventory of domain concepts, not twelve equivalent object types.
- REA, COFRIS, UFO, and OntoUML are mandatory comparison baselines.
- The candidate research gap is narrowed to formal transition admissibility and explicit model-to-world boundaries.
- No novelty claim is established.
- No token, issuance mechanism, market mechanism, or software implementation is authorized.

## 11. What this document is not

DES-004 is not:
- a completed formal ontology;
- a replacement for REA, COFRIS, UFO, or OntoUML;
- proof of a novel economic theory or asset class;
- a finalized graph schema, API, or smart contract;
- a legal classification of claims, obligations, ownership, or collateral;
- evidence that NEC already proves properties of real-world economic arrangements;
- authorization to issue a coin, token, or other financial instrument.

---

**Status:** The preliminary taxonomy has been corrected at the conceptual level. The next task is a concrete side-by-side model comparison against REA/COFRIS, not implementation of a token or a new ledger.
