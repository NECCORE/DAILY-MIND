# DES-001 — Digital Economic Entities: Architecture

**Version:** 0.1.0  
**Status:** Exploratory specification; formalization and independent review pending  
**Research area:** Digital economic structures  
**Language:** English

---

## 1. Purpose

This document establishes a research direction for digital economic entities without assuming that the resulting system must be a cryptocurrency, fungible token, meme coin, debt instrument, or blockchain record.

The research question is:

> Can a digital economic system represent economic relationships as explicit, typed, verifiable entities whose rights, obligations, provenance, evidence, lifecycle, and transition rules remain distinct?

The initial hypothesis is that an economic instrument should not be modelled merely as an arbitrary quantity with a token policy attached. It may instead be represented as a structured object whose meaning is determined by explicit economic relationships, authoritative events, evidence, and execution conditions.

This is a hypothesis, not an established result. No claim of scientific or commercial novelty is made before comparison with existing systems and independent review.

## 2. The problem

A single digital unit is often expected to serve several different purposes:

- unit of account;
- medium of exchange;
- evidence of participation;
- access permission;
- claim against an issuer;
- basis for distributing proceeds;
- governance power;
- speculative market object.

These functions are not equivalent. Combining them without an explicit semantic model can obscure what a holder actually possesses, who owes performance, what event created the position, and what happens when an obligation is disputed or breached.

The following concepts must remain distinct:

1. economic output or value created;
2. participant contribution;
3. accounting measure;
4. nominal quantity of issued units;
5. legal or contractual claim;
6. market price;
7. obligation actually performed;
8. realized economic result.

None is a substitute for another without a justified conversion rule.

## 3. Core definitions

### 3.1 Digital Economic Entity

A **Digital Economic Entity (DEE)** is an identifiable digital object representing one or more explicitly defined economic functions, positions, rights, obligations, permissions, or states. It has defined rules for creation, change, transfer, performance, and termination.

A DEE may be a standalone object, an aggregate of several positions, a representation of an external obligation, a record of a verified economic event, or a non-transferable accounting or access object.

A DEE does not have to be a token, a fungible unit, a crypto-asset, or a record on a public blockchain.

### 3.2 Economic Position

An **Economic Position** is a formal relationship between a participant and another participant, a system, a resource, an outcome, or an obligation.

A position should identify, where applicable:
- its holder;
- its counterparty or responsible party;
- its subject;
- the right, duty, permission, or restriction it represents;
- the conditions under which it arises;
- the rules governing change and termination;
- its performance conditions;
- its evidence and authority sources.

A position may have no market price and need not be transferable.

### 3.3 Economic Event

An **Economic Event** is a recorded occurrence or state change that matters to the economic model, such as creation of an output, acceptance of a contribution, assumption of an obligation, issuance, transfer, performance, default, correction, or termination.

An event record must identify its source, time, scope, evidence, and verification outcome. Recording an event does not by itself prove the truth of the external assertion.

### 3.4 Economic Value

**Economic Value** is a context-dependent property of an output or resource.

It is not identical to nominal units, an issuer's assertion, the price of the latest trade, capital raised, or a promise of future returns.

An estimate depends on the object, method, data, time, assumptions, rights, obligations, and risks. A sound system must permit an estimate to be unknown, disputed, or inapplicable.

### 3.5 Verified Contribution

A **Verified Contribution** is an action, resource, output, or undertaking for which predefined acceptance and evidence requirements have been satisfied.

Verification of a contribution does not automatically create a right to ownership, payment, governance, or proceeds. Such consequences require separately defined rules and a valid basis in the relevant context.

### 3.6 Claim and Obligation

A **Claim** is a position that entitles its holder to require specified performance from an obligated party when stated conditions are met.

An **Obligation** is a defined duty to act, transfer a resource, produce an outcome, or refrain from an action.

An accounting record, score, access permission, and claim are different semantic types. They must not be treated as interchangeable by default.

## 4. Conceptual architecture

A DEE is provisionally represented as:

\[
DEE = (ID, K, P, O, R, L, Q, H)
\]

where:

- \(ID\) — stable entity identifier;
- \(K\) — semantic type or class;
- \(P\) — associated economic positions;
- \(O\) — obligations and restrictions;
- \(R\) — applicable rules and rule version;
- \(L\) — lifecycle state;
- \(Q\) — evidence and authority references;
- \(H\) — history of accepted events and transitions.

This is a conceptual tuple, not a finalized storage schema, wire format, or ABI.

### 4.1 Separation of layers

The architecture should distinguish:

1. **Economic world:** participants, resources, actions, outputs, counterparties, and external conditions.
2. **Observation and evidence:** data, documents, signatures, measurements, attestations, and sources.
3. **Economic model:** definitions of value, contribution, risk, obligations, and distribution.
4. **Economic positions:** rights, claims, permissions, restrictions, and duties.
5. **Transition rules:** conditions for creating, changing, transferring, performing, and terminating positions.
6. **Accounting and settlement:** state recording, reconciliation, settlement, and closure of obligations.
7. **Presentation and infrastructure:** interfaces, databases, distributed ledgers, blockchains, and integrations.

Infrastructure must not dictate economic semantics merely because its implementation constraints are convenient.

### 4.2 Multiple representations

The same economic position may be represented by a database record, a signed document, a contract, a distributed ledger entry, or a combination of systems. The representation layer should remain replaceable while preserving the defined semantics and evidence requirements.

## 5. Creation and recognition of value

Creation of an output must be distinguished from recognition, valuation, and distribution.

A provisional lifecycle is:

1. An action, resource, or output occurs in the subject system.
2. An event record is created with provenance.
3. Evidence is checked under the applicable verification policy.
4. The economic model determines whether the event qualifies as a contribution or output.
5. The system separately determines whether any positions or obligations arise.
6. If relevant, valuation is performed with an identified method, inputs, date, and uncertainty.
7. Eligible positions are recorded under the applicable rules.
8. Performance of obligations is recorded as separate events.

The inference chain “event recorded → value created → payment right exists” is invalid unless every transition has an independent basis.

### 5.1 Partial valuation

Valuation may be partial:

\[
V : (X, M, t) \rightharpoonup \mathbb{R} \cup \{UNKNOWN, NOT\_APPLICABLE\}
\]

where \(X\) is the object or output, \(M\) is the valuation method and its assumptions, and \(t\) is the valuation time.

A valuation result should retain the method, source data, time, responsible party, uncertainty range, and independent-review status where applicable.

## 6. Issuance and supply changes

Issuance of an economic position is a separate event, not proof that economic value has been created.

Each issuance mechanism must specify:
- the actor or process authorized to issue;
- the event that provides the basis;
- mandatory evidence;
- the class of position created;
- the rights and obligations that arise;
- whether collateral or counter-performance exists;
- how risk and uncertainty are treated;
- whether correction, cancellation, or redemption is permitted;
- who is responsible for erroneous issuance.

Possible bases include accepted contribution, provision of a resource, assumption of an obligation, grant of access, or distribution of an output. No universal issuance formula is defined before the instrument class and economic scenario are specified.

The following statements are not equivalent:

- issuance does not prove value creation;
- burning units does not prove that the remaining units became more valuable;
- limited supply does not prove demand;
- verified contribution does not prove an equal monetary valuation;
- a recorded reserve does not prove its sufficiency or liquidity;
- a promise to pay does not prove the ability to perform.

## 7. Transfer, performance, and termination

Transfer must evaluate not merely a change of holder, but also whether associated rights, duties, restrictions, and risks may legally and economically move to the recipient.

Each position class must define transferability, recipient conditions, required consent, effects on the original party, partial transfer rules, effective time, and dispute handling.

Performance is not complete merely because the obligated party records that it has performed. A defined acceptance criterion is required, including counterparty confirmation where appropriate.

Termination may follow performance, expiry, waiver, agreement, an applicable legal basis, default, or another defined event. The reason must remain in the history.

## 8. Formal transition model

A future economic system may be represented as:

\[
\mathcal{M} = (S, E, T, C, A, D)
\]

where:

- \(S\) — admissible states;
- \(E\) — typed economic events;
- \(T\) — state-transition relation;
- \(C\) — constraints and invariants;
- \(A\) — actor authority and authorization rules;
- \(D\) — evidence required to accept a transition.

A transition \(s \xrightarrow{e} s'\) is admissible only when the event type is valid, its source and actor authority are established, required evidence passes the applicable checks, preconditions hold, constraints are preserved, and the new state is consistent with the accepted history.

This does not yet select a formal language, verification algorithm, or trust model.

### 8.1 Potential use of NEC

NEC may be investigated as a method for analysing admissible transitions, reachability, inevitability, and counterexamples within an explicitly specified economic model.

The boundary of inference must remain explicit:

- a theorem about a model does not prove that the model fully represents a real market;
- inevitability within a model does not guarantee an event in the real economy;
- NEC is not an oracle for price, demand, solvency, or legal validity;
- a computational guarantee applies only to the model class for which it has been established.

Any transfer of a conclusion to a real system requires independent justification of the correspondence between the model and the actual participants, obligations, events, and constraints.

## 9. Initial design invariants

The following are proposed requirements for future implementations. Their formal consistency and sufficiency remain to be established.

1. **Semantic separation:** accounting units, participation, access rights, claims, and obligations are not conflated.
2. **Provenance:** every economic position has a traceable basis for creation.
3. **Explicit obligations:** the obligated party, subject, conditions, and performance criteria are explicit.
4. **Valuation separation:** nominal amount, valuation, market price, and realized performance remain distinct.
5. **Verifiable transitions:** every state change has a type, basis, authority, and evidence.
6. **Historical integrity:** corrections do not silently erase accepted events.
7. **No hidden issuance:** issuance authority and conditions are inspectable within the selected transparency model.
8. **Preserved restrictions:** transfer cannot silently remove associated obligations or constraints.
9. **Explicit uncertainty:** unknown or disputed valuation is not replaced by an invented precise amount.
10. **Model/reality separation:** conclusions are bounded by the assumptions and scope of the model.
11. **No return guarantee:** the architecture does not represent existence of an instrument as a promise of price appreciation, profit, or liquidity.
12. **Infrastructure independence:** economic semantics are not inseparable from a single blockchain, ledger, wallet, or provider.

## 10. Rule governance and evolution

Economic rules must have an identifier, version, scope, effective date, approving authority, and migration conditions.

A rule change must not silently rewrite the meaning of already-performed obligations. Each change must identify affected positions, notification requirements, consent requirements, surviving obligations, incompatible states, dispute routes, and decision authority.

The governance mechanism must not provide a single administrator with hidden authority to arbitrarily rewrite balances, rights, history, or performance conditions.

## 11. Security, trust, and legal boundaries

Technical verifiability is not the same as truth of an external event. A signature may establish control of a key under a chosen trust model, but does not independently prove the truth of the signer's assertion.

Further research must cover key compromise and recovery, false or conflicting evidence, collusion, fraudulent attestations, issuer default, oracle risk, privacy, disputes, reversals, applicable law, licensing, taxation, and regulation.

A digital description of a right does not automatically create that right. Legal characterization depends on the actual arrangement, participants, jurisdiction, and applicable law. This document makes no legal determination.

## 12. Difference from a token-first model

A token may serve as one technical representation of a DEE, but is not a required form.

| Dimension | Token-first simplification | Proposed DEE model |
|---|---|---|
| Primary object | Balance of units | Typed economic position or aggregate |
| Semantics | Often split between contract and external description | Explicitly defined for each position class |
| Issuance | Quantity and minting rules | Basis, authority, evidence, and consequences |
| Value | May be inferred from market narrative | Separated from nominal amount, price, and issuance |
| Obligations | May remain external | Explicitly represented and linked to responsible parties |
| Transfer | Usually moves a balance | Evaluates transferability of specific rights and duties |
| Performance | May be external to the token | Has its own acceptance and confirmation conditions |
| Infrastructure | Often tied to one standard or network | Replaceable implementation layer |

This table describes an architectural distinction, not a claim that every existing token system has these limitations. Existing systems may already implement some of the proposed principles; comparative research is required.

## 13. Deliberately unresolved design choices

This version does not fix:
- a universal monetary unit;
- a universal issuance formula;
- a price-formation algorithm;
- mandatory collateral or reserves;
- a universal proceeds-distribution method;
- universal transferability;
- mandatory blockchain use;
- a jurisdiction;
- a token standard;
- a promise of returns or market appreciation;
- one universal type of digital economic entity.

These are not blanks to be filled by arbitrary assumptions. Each requires a concrete scenario, risk model, and verification criteria.

## 14. Research programme

### Stage A — Semantic and comparative review

Compare the model with existing concepts: assets, claims, obligations, units of account, digital representations of rights, electronic money, tokens, and distributed-ledger records. Identify existing analogues before making novelty claims. Check whether the definitions confuse objects, records, rights, evidence, and valuation.

### Stage B — Minimal formal model

Define minimal entity and relation types, states, events, transition rules, and invariants. Formalize issuance, transfer, performance, and termination preconditions. Construct counterexamples for invalid and conflicting transitions.

### Stage C — Concrete economic scenario

Select one scenario with real participants, a describable contribution, an output, responsible parties, explicit rights and duties, verifiable performance, and measurable economic effectiveness. Select the scenario before designing an issuance formula.

### Stage D — Independent examination

Check hidden assumptions, adversarial events, accounting and settlement correctness, default, history replay, distribution, model-to-world correspondence, and differences from existing architectures.

### Stage E — Prototype

Implementation begins only after the semantic and formal model is stable enough to test. The prototype must be minimal, verifiable, and avoid premature dependence on one infrastructure.

## 15. Entry criteria for implementation

A prototype is not authorized merely because the concept appears attractive.

Minimum entry criteria:
1. economic position types are defined;
2. rights and obligations are explicit for each type;
3. states and transitions are formally described;
4. evidence sources are identified;
5. invariants have testable formulations;
6. a concrete economic scenario is selected;
7. negative scenarios are specified;
8. legal and subject-matter boundaries are stated.

If a critical criterion is unmet, work remains at the research level.

## 16. Next research task

**DES-002 — Taxonomy of Digital Economic Positions.**

The task is to identify the minimal set of position types that cannot safely be collapsed into one universal unit, and to construct a matrix of their lifecycle, rights, obligations, transfer, and performance rules.

Until that classification is examined, do not commit to tokenomics, issuance formulas, an asset ticker, or a market-trading mechanism.

## 17. What this document is not

DES-001 is not:
- a finished cryptocurrency, token, or meme coin;
- an investment offer or promise of returns;
- proof that the architecture is unique or superior to existing solutions;
- a legal opinion on digital assets;
- a commitment to a particular blockchain, network, wallet, token standard, or jurisdiction;
- an implemented issuance, valuation, or distribution mechanism;
- a claim that recording an event proves real economic value;
- a universal economic oracle;
- a constraint on future models, mechanisms, or implementations without demonstrated necessity.

---

**Status:** The initial architectural hypothesis and its validation programme are recorded. The next result must be a precise classification of economic positions, not issuance of a digital unit.
