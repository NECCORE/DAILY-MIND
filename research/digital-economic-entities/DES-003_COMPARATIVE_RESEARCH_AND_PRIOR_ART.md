# DES-003 — Comparative Research and Prior-Art Boundary

**Version:** 0.1.0  
**Status:** Initial desk research; not a patentability or legal opinion  
**Research date:** 2026-12-03  
**Scope:** Comparison of the Digital Economic Entities (DEE) hypothesis with selected existing standards, architectures, and economic models  
**Language:** English

---

## 1. Executive conclusion

The broad idea behind Digital Economic Entities (DEE) is **not novel by itself**.

Existing work already addresses substantial parts of the proposed direction:

- W3C Verifiable Credentials provide issuer-holder-verifier relationships, machine-verifiable claims, evidence, validity periods, credential status, and schemas.
- ERC-3643 provides permissioned token lifecycle controls, identity and eligibility checks, transfer restrictions, freezing, recovery, issuance, and cancellation.
- Shared Ledger Accounting / COFRIS research models economic exchange as an evolving relationship and explicitly treats resources, obligations, and fulfillment.
- BIS research examines tokenised claims, programmable platforms, settlement, collateral, and unified ledgers.
- Mutual credit systems model reciprocal obligations and balances between participants.
- Cooperative principles provide established mechanisms for member contribution, democratic control, reserves, and distribution of surplus according to member transactions.

Therefore, neither "typed digital economic positions", nor "claims plus evidence", nor "programmable economic relationships", nor "contribution-based distribution" can be claimed as a new invention without a much narrower and better-supported distinction.

The research programme remains viable, but the novelty claim must be reduced. The potential research contribution may lie in a precise formal model that unifies selected semantic positions, evidence provenance, authority, and admissible transitions while preserving the distinction between a digital assertion and the real-world economic/legal fact it represents. Even this candidate must be compared against prior art more deeply and tested for actual gaps.

**Current conclusion: novelty is unproven. No token design or implementation is authorized by this report.**

## 2. Research method and limitations

This is a targeted desk review of primary standards, institutional publications, and selected academic research. It is not an exhaustive systematic literature review.

The comparison asks:
1. What object does each system model?
2. Which relationships, rights, duties, or claims are represented?
3. How are evidence, identity, authority, and validity handled?
4. Which transitions are specified or enforced?
5. What does the system explicitly not establish?
6. Which parts overlap with DES-001 and DES-002?
7. Is there a demonstrated gap, or merely a different vocabulary?

A search result or published standard is evidence that a concept exists, not proof that every implementation is complete or effective. Conversely, absence from this limited review is not evidence of novelty.

## 3. Prior-art comparison

### 3.1 W3C Verifiable Credentials Data Model v2.0

**Primary source:** https://www.w3.org/TR/vc-data-model-2.0/  
**Status:** W3C Recommendation, 15 May 2025.

The W3C model defines a credential as a set of claims made by an issuer about one or more subjects. Its ecosystem includes issuers, holders, and verifiers. The model supports evidence, validity periods, credential status, schemas, presentations, and cryptographic securing mechanisms.

A critical distinction in the specification is that cryptographic verification of a credential does not prove the truth of the claims inside it. Verifiers must apply their own policies before relying on claims.

**Overlap with DEE:**
- issuer, subject, holder, and verifier roles;
- claims and evidence;
- validity and revocation/status;
- schemas and type constraints;
- separation of verification from acceptance.

**What it does not define as a complete economic system:**
- a universal economic-position ontology;
- the full accounting relationship between resources, claims, obligations, and settlement;
- a general economic valuation method;
- a universal proceeds-distribution model;
- a complete model of real-world performance and default.

**Consequence:** DEE must not present provenance, attestations, or evidence references as a new idea. It may reuse or map to VC concepts. A possible gap is the formal composition of evidence-backed claims into economic positions and their admissible lifecycle transitions, but that gap is not yet proven.

### 3.2 ERC-3643 / T-REX

**Primary sources:**
- https://eips.ethereum.org/EIPS/eip-3643
- https://www.erc3643.org/the-standard

ERC-3643 is a permissioned token standard for regulated assets. It builds on ERC-20 and adds identity registries, trusted claim issuers, compliance checks, transfer restrictions, issuer/agent roles, freeze and pause controls, recovery, minting, burning, and batch operations.

**Overlap with DEE:**
- typed or rule-bound asset positions;
- identity and eligibility;
- lifecycle and transfer restrictions;
- authorized agents and governance roles;
- freezing, recovery, issuance, and cancellation.

**Difference in emphasis:** ERC-3643 is a token standard for permissioned assets. It is not a general ontology of all economic relationships. It does not make an asset legally compliant by itself; legal characterization and issuer obligations remain external matters.

**Consequence:** A claim that DEE is new because it adds lifecycle, permissions, identity, or controlled transfer to digital assets would be incorrect. The candidate distinction must be deeper than token controls.

### 3.3 Shared Ledger Accounting, COFRIS, and the Economic Exchange pattern

**Primary source:** Weigand, Blums, de Kruijff, "Shared Ledger Accounting — Implementing the Economic Exchange pattern", Information Systems, Volume 90, 2020.  
https://doi.org/10.1016/j.is.2019.101437

This research grounds shared-ledger accounting in an accounting ontology. It emphasizes that an economic exchange is not merely an isolated event, but an evolving relationship. It explicitly models economic resources, obligations, fulfillment, valuation, and shared representations of business exchange.

**Overlap with DEE:**
- economic relationships rather than isolated token balances;
- obligations and fulfillment;
- resources and valuation;
- conceptual separation between real/economic meaning and technical representation;
- auditability and shared state.

**Consequence:** This is a particularly important prior-art challenge. DES-001 already uses the language of evolving economic positions, events, obligations, evidence, and separate representation layers. These ideas overlap materially with the Economic Exchange pattern and accounting ontologies. DES must compare its formal model against COFRIS/REA and related ontologies before claiming an original economic model.

**Potential distinction to investigate:** whether a model can express a broader set of independently typed positions (including attestations, access, claims, governance authority, collateral, and conditional distribution rights) while defining proof-carrying transition preconditions and explicit model-to-world boundaries. This is a research question, not a demonstrated contribution.

### 3.4 BIS tokenisation and programmable financial platforms

**Primary sources:**
- BIS/CPMI, "Tokenisation in the context of money and other assets: concepts and implications for central banks" (21 October 2024): https://www.bis.org/publications/tokenisation-context-money-and-other-assets-concepts-and-implications-central-banks
- BIS, "The next-generation monetary and financial system", Annual Economic Report 2025: https://www.bis.org/publications/aer-2025/next-generation-monetary-financial-system
- BIS, "The tokenisation continuum" (11 April 2023): https://www.bis.org/publications/bulletin-72-tokenisation-continuum

BIS research examines tokenised claims, programmable platforms, lifecycle integration, governance, risk management, collateral, settlement, and the possibility of unified ledgers. It also emphasizes that tokenisation does not remove the need for sound governance, risk management, legal arrangements, or reliable settlement assets.

**Overlap with DEE:**
- programmable economic claims;
- lifecycle-aware asset operations;
- settlement and collateral;
- composability and governance;
- platform-level representation of assets and money.

**Consequence:** DEE cannot claim novelty for programmable claims or combining money and assets on a programmable platform. Its scope must be distinguished from financial-market infrastructure and tokenisation architecture.

### 3.5 Mutual credit and local exchange trading systems

**Selected academic source:** "Are Private (Digital) Moneys (Disruptive) Social Innovations? An Exploration of Different Designs", Journal of Social Entrepreneurship.  
https://doi.org/10.1080/19420676.2017.1364287

The study describes mutual credit systems in which members exchange goods or services using reciprocal account balances. In a typical transaction, one member's account is debited and another's credited, with the sum of balances maintained at zero by design. It also documents practical problems, including imbalanced accumulation, limited convertibility, and participant exit.

**Overlap with DEE:**
- participant relationships;
- contribution and exchange;
- internal accounting units;
- reciprocal obligations and balances;
- network-level economic rules.

**Consequence:** A new internal unit, contribution score, or member balance is not a novel mechanism. Any proposed system must address credit limits, default, concentration, exit, acceptance, and the economic usefulness of accumulated balances.

### 3.6 Cooperative economic participation

**Primary source:** International Cooperative Alliance, Cooperative Identity, Principle 3 — Member Economic Participation.  
https://ica.coop/en/cooperatives/cooperative-identity

The principle states that members contribute equitably to and democratically control cooperative capital. Surpluses may be allocated to reserves, member benefit in proportion to transactions with the cooperative, and other member-approved activities.

**Overlap with DEE:**
- member contribution;
- governance rights;
- reserves;
- distribution based on economic participation;
- separation between capital and member benefit.

**Consequence:** Contribution-based distribution and governance linked to membership are established economic and organizational patterns. A digital representation of these relationships is not, by itself, a new economic mechanism.

## 4. Comparison matrix

| Existing model | Claims / rights | Obligations | Evidence / provenance | Lifecycle / transitions | Economic accounting | Main overlap |
|---|---|---|---|---|---|---|
| W3C VC v2.0 | Claims about subjects | Not a general obligation model | Strong credential issuer, proof, evidence, status | Validity and credential status | Not its purpose | Attestations, evidence, verification |
| ERC-3643 | Permissioned token holdings and related rights | Offering and compliance conditions | Identity claims and trusted issuers | Strong token lifecycle and transfer controls | Token balances, not general economic ontology | Issuance, identity, restrictions, lifecycle |
| COFRIS / Shared Ledger | Economic exchange relationships | Explicit obligations and fulfillment | Accounting and shared-ledger records | Evolving exchange relationship | Strong accounting orientation | Economic relationships, resources, obligations |
| BIS programmable platforms | Tokenised claims and assets | Contractual and settlement arrangements | Platform governance and institutional controls | Programmable lifecycle and settlement | Financial market infrastructure | Programmable assets, settlement, collateral |
| Mutual credit | Internal balances and reciprocal claims | Reciprocal member obligations | Member accounts and agreed rules | Transactions and account balances | Strong network accounting | Contribution/exchange, internal units |
| Cooperatives | Membership and economic participation rights | Member obligations under cooperative rules | Membership and organizational records | Governance and surplus allocation | Capital, reserves, surplus allocation | Contribution, governance, distribution |

This table is a high-level comparison. It is not a claim that all systems share one formal semantics or that each implementation supports every listed property.

## 5. Preliminary gap analysis

The current DES proposal has several components that are already known. The following table distinguishes established concepts from candidate research questions.

| DES proposal | Prior-art status | Research decision |
|---|---|---|
| Digital claims and attestations | Established in W3C VC and related systems | Reuse and map; do not claim novelty |
| Evidence provenance and issuer identity | Established | Reuse known patterns; investigate economic-specific trust composition |
| Transfer restrictions and lifecycle controls | Established in ERC-3643 and others | Do not claim novelty |
| Economic relationships and obligations | Established in COFRIS/REA and accounting research | Perform formal comparison before defining new ontology |
| Contribution-based surplus distribution | Established in cooperative models | Treat as known economic pattern |
| Mutual balances and reciprocal credit | Established in mutual credit systems | Treat as known mechanism; study failure modes |
| Economic positions as typed relationships | Established in parts across several fields | Novelty unproven; define exact formal difference |
| Explicit proof requirements for each transition | Partly present across credential, compliance, and accounting systems | Investigate whether a unified formal model is missing |
| Model-to-world boundary: a valid digital proof is not proof of external economic truth | Explicitly recognized in W3C VC and institutional work | Not novel as a principle; investigate operational formalization |
| NEC-based admissibility analysis for economic transitions | Not established by this review | Candidate for a narrow research question; requires literature review and proof of applicability |

## 6. Candidate research contribution

The strongest candidate is **not a new coin** and not a generic token standard.

The candidate is a formal, infrastructure-independent model for admissible economic-position transitions, where each transition is checked against:

1. a typed source position and target position;
2. the actor's authority for the transition;
3. the governing rule version;
4. the preconditions and constraints;
5. the required evidence and its provenance;
6. effects on linked claims and obligations;
7. the expected post-state;
8. failure, dispute, correction, and default paths.

The model would need to distinguish at least three levels:

- **Digital assertion:** what a record or credential states.
- **Accepted system fact:** what a defined verification and governance process recognizes.
- **External economic/legal fact:** what actually happened or what is enforceable outside the system.

A transition can be valid at one level and invalid or unproven at another.

### 6.1 Possible NEC connection

NEC may be applied to analyze whether a transition is admissible, inevitable, impossible, or reachable within a formal model.

This is not a claim that NEC can establish real-world value, market demand, solvency, or legal enforceability. Any theorem is limited by the formal model and its correspondence to the external system.

A concrete contribution would require:
- a defined class of economic transition systems;
- formal semantics;
- explicit assumptions;
- soundness/completeness or other precisely stated guarantees;
- counterexamples and adversarial tests;
- comparison with existing formal methods and accounting ontologies.

## 7. Research questions to resolve

Before designing a token, answer the following:

1. What exact class of economic systems cannot be represented adequately by existing accounting ontologies, credential standards, token standards, or smart-contract frameworks?
2. What is the minimal formal object that captures a position without collapsing rights, duties, evidence, valuation, and state?
3. Which transition rules are not adequately handled by existing approaches?
4. Can transition admissibility be proved mechanically while retaining explicit external evidence requirements?
5. What new property or guarantee does the proposed model provide that existing systems do not?
6. What counterexample demonstrates a concrete failure of an existing model and a correct handling by the proposed model?
7. Does the model reduce complexity, risk, or verification cost in a measurable scenario?
8. Can the proposed contribution be expressed without requiring a new blockchain, token, or currency?

If these questions cannot be answered with a reproducible example, the research should not claim a new mechanism.

## 8. Required next research stages

### Stage 1 — Ontology comparison

Read and map REA, COFRIS, UFO/OntoUML, and related accounting ontology literature against DES-001 and DES-002. Produce a concept mapping with definitions, correspondences, conflicts, and uncovered concepts.

### Stage 2 — Standards mapping

Map W3C VC, relevant identity and authorization standards, ERC-20/ERC-3643, and relevant accounting/settlement standards to DES concepts. Mark each item as reuse, extension, incompatible, or unresolved.

### Stage 3 — Formal counterexample

Construct one small economic scenario and demonstrate:
- what existing models represent correctly;
- what they do not represent or require external logic to represent;
- the exact failure or ambiguity;
- how the candidate formal model handles it;
- what is gained and what new assumptions are introduced.

### Stage 4 — Independent review

Ask reviewers with backgrounds in accounting ontology, distributed systems, formal methods, economics, and relevant law to challenge the claim. The review should be adversarial, not promotional.

### Stage 5 — Novelty decision

Only after the above stages may the project choose one of these outcomes:
- a genuinely distinct formal contribution;
- an integration/reference architecture built from existing standards;
- a domain-specific implementation profile;
- a useful product design with no claim of scientific novelty;
- termination of the research direction if no meaningful gap is found.

## 9. Decision record

As of this version:

- The broad DEE concept is not established as novel.
- The twelve position classes are a working taxonomy, not a new economic ontology.
- Existing standards and research already cover substantial portions of the proposal.
- No token, currency, issuance formula, or market mechanism is selected.
- No implementation is authorized by this report.
- The next objective is to identify a precise, reproducible gap against accounting ontologies and existing standards.

## 10. What this document is not

DES-003 is not:
- a systematic review of all relevant literature;
- a patentability or freedom-to-operate opinion;
- proof that no novelty exists;
- proof that the proposed architecture is superior;
- a token whitepaper or investment offer;
- a legal or regulatory opinion;
- a validation of real-world economic demand;
- authorization to issue, sell, distribute, or trade a digital asset.

---

**Final status:** The initial comparison materially narrows the novelty claim. The project must now prove a specific formal gap or deliberately position itself as an integration architecture rather than inventing terminology for established concepts.
