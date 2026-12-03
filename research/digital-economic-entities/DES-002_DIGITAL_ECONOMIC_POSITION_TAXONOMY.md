# DES-002 — Taxonomy of Digital Economic Positions

**Version:** 0.1.0  
**Status:** Preliminary taxonomy; refinement and counterexamples pending  
**Basis:** DES-001, version 0.1.0  
**Scope:** Semantic classification of economic positions represented within digital economic entities  
**Language:** English

## 1. Purpose

This document proposes an initial classification of economic positions that may be represented by a Digital Economic Entity (DEE). The goal is to prevent economically different functions from being merged into one generic unit without an explicit, justified conversion.

Classification is based on the relationship a position establishes or attests to, not on its storage technology. A position may be represented in a database, signed document, smart contract, distributed ledger, or another infrastructure. The list is preliminary and is not claimed to exhaust all economic relationships.

## 2. Classification rule

A position is classified by the relationship it establishes or attests to. Its class cannot be inferred solely from its name, ticker, quantity, data format, transferability, market price, issuer statement, or presence on a blockchain.

One DEE may aggregate multiple positions. Each position retains its own rights, obligations, conditions, and lifecycle.

**Atomic Position:** the smallest semantically independent relationship that can be described without conflating incompatible rights and duties.

**Composite Entity:** an object aggregating atomic positions under a shared identifier, provenance, or rule set. Aggregation does not make the positions homogeneous.

## 3. Preliminary taxonomy

### 3.1 Unit of Account
Represents a quantitative scale or unit of measurement for accounting. It may measure a resource quantity, express the size of an obligation, maintain an internal balance, or compare quantities within a defined accounting system. It creates a means of quantitative expression only. It does not by itself create ownership, a claim, payment obligation, liquidity, or market value.

### 3.2 Participation Attestation
Attests that a subject participated in a specified process or event. It attests to participation only to the extent supported by its evidence. It does not automatically create ownership, voting power, reward, payment, or a claim.

### 3.3 Contribution Attestation
Attests that a defined contribution has been accepted: an action, resource, output, work, or another agreed form of participation.

It should identify the contributor, subject and amount of contribution, acceptance criteria, accepting party or verification rule, evidence, applicable rule version, timestamp, and status (claimed, under review, accepted, rejected, disputed, or revoked).

It does not automatically create monetary valuation, ownership, payment, proceeds, or governance rights.

### 3.4 Access Right
Grants permission to use a specified resource, function, space, or service within defined boundaries. It must identify the accessible object, permitted actions, authorized subject, duration, suspension and termination conditions, delegation rules, and revocation or appeal process.

An access right is not ownership of the resource.

### 3.5 Claim
Gives its holder the right to require specified performance from an obligated party when defined conditions are satisfied.

It should identify the claimant, obligated party, subject and amount of performance, triggering conditions, due date or event, permitted performance methods, breach consequences, basis of creation, and assignment, transfer, or termination rules.

A digital record does not prove the obligated party's solvency or legal enforceability of the claim.

### 3.6 Obligation
Records a duty to act, transfer a resource, produce an outcome, or refrain from an action.

It should identify the obligated party, beneficiary or party entitled to demand performance where applicable, subject, conditions and deadline, performance criterion, evidence of performance, breach consequences, and amendment or termination rules.

An obligation is not the performance itself.

### 3.7 Settlement Position
Represents the state of settlement between parties or within an accounting system. It may describe an accrued amount, offsetting claims, netting, withholding, disputed amount, outstanding balance, or reconciliation status.

A settlement position does not prove that payment occurred, funds are available, or an obligation has been discharged.

### 3.8 Right to Distributed Proceeds
Represents a conditional or vested right to receive part of a specified output, resource, or distributable pool.

It must identify the source pool, vesting conditions, allocation formula or procedure, priorities and restrictions, responsible party, due date and form of performance, and consequences of an insufficient pool.

It does not prove that profit exists, reserves are sufficient, or payment is guaranteed.

### 3.9 Reputation Position
Represents a verifiable characterization of a subject's history of actions, performance, or trustworthiness under a specified method.

It should identify the subject of assessment, data sources, period, methodology, limitations, dispute and correction mechanisms, and uncertainty or incompleteness.

It must not automatically become a monetary claim or a universal measure of personal worth.

### 3.10 Governance Authority
Grants a defined scope of authority to participate in decisions or perform governance actions.

It must identify the authority holder, scope, permitted decisions, constraints, duration, delegation, revocation, conflicts of interest, and review or challenge mechanism.

Governance authority is not equivalent to ownership or an economic claim.

### 3.11 Ownership or Equity Interest
Represents an interest in property, capital, or an organization under an applicable legal or contractual structure, with specified property and/or governance consequences.

Its meaning cannot be inferred solely from a label, unit count, or ledger entry. Until its legal basis is established, it must be treated as an unverified legal characterization.

### 3.12 Collateral or Security Position
Records a resource or right designated to secure a specified obligation.

It must identify the secured obligation, collateral subject, provider, party or mechanism entitled to enforce the security, valuation method where relevant, priority, restrictions on reuse, and release or enforcement conditions.

A reserve or collateral record does not prove that the resource exists, is sufficient, liquid, or legally available. Separate evidence is required.

## 4. Semantic comparison matrix

| Position class | Main function | Obligated party necessarily present? | Claim arises automatically? | Separate performance evidence? |
|---|---|---|---|---|
| Unit of Account | Measurement | No | No | Not applicable |
| Participation Attestation | Attests participation | Not necessarily | No | Participation itself must be evidenced |
| Contribution Attestation | Attests accepted contribution | Not necessarily | No | Acceptance must be evidenced |
| Access Right | Permission | Not necessarily | Not necessarily | Access provision is checked |
| Claim | Requires performance | Yes, where directed at a party | Within the claim's conditions | Yes |
| Obligation | Duty to perform | Yes | Not by itself | Yes |
| Settlement Position | Settlement state | Depends on content | Not necessarily | Yes, for claimed discharge |
| Right to Distributed Proceeds | Receipt of an output | Usually, if a responsible party exists | Only after vesting conditions | Yes |
| Reputation Position | Characterizes history | No | No | Sources and method are checked |
| Governance Authority | Decision power | No | No | Legitimacy of action is checked |
| Ownership or Equity Interest | Property/capital interest | Depends on structure | Determined by applicable law | For specific performance, where relevant |
| Collateral or Security Position | Secures an obligation | Depends on structure | Does not create the primary claim | Existence and availability must be checked |

This matrix is preliminary. A legal system may define additional attributes or different terminology.

## 5. Required position record

Each atomic position should have a structured record. If a field does not apply, that fact should be explicit rather than silently omitted.

| Field | Meaning |
|---|---|
| position_id | Stable identifier |
| position_kind | Semantic class |
| holder | Position holder |
| counterparty | Counterparty or responsible party, if any |
| subject | Subject of the position |
| quantity | Quantity, if applicable |
| unit | Unit of measurement, if applicable |
| rights | Granted rights |
| obligations | Associated duties |
| conditions | Creation and operation conditions |
| transfer_policy | Transfer rules |
| lifecycle_state | Current lifecycle state |
| evidence_refs | Evidence references |
| authority_ref | Authority source |
| rule_version | Applicable rule version |
| legal_basis | Legal basis or review status |
| valuation | Valuation and method, if applicable |
| risk_profile | Risks and responsibility allocation |
| created_at | Creation time |
| effective_at | Effective time |
| expires_at | Expiry time, if any |
| history_ref | Event and correction history |

This record is not a final database schema or API. Types, required fields, and normalization are deferred until the formal model is developed.

## 6. Lifecycle

Lifecycle state and semantic class are independent. A claim may be conditional, active, disputed, fulfilled, or terminated while remaining a claim by type.

Preliminary lifecycle states:

1. PROPOSED — proposed but not accepted.
2. PENDING_EVIDENCE — evidence is outstanding.
3. UNDER_REVIEW — review is in progress.
4. ACTIVE — creation conditions are met and the position is active.
5. RESTRICTED — activity is limited under a defined basis.
6. DISPUTED — the position is contested.
7. PARTIALLY_FULFILLED — part of the required performance is confirmed.
8. FULFILLED — the required performance is confirmed.
9. EXPIRED — the position's term has ended.
10. DEFAULTED — a breach is recorded under a defined criterion.
11. CANCELLED — cancelled on an allowed basis.
12. SUPERSEDED — replaced by a new or corrective position.

Not every class uses every state. Allowed transitions must be specified for each class.

### 6.1 History correction

An accepted event must not be silently rewritten. A correction should be a new event that references the original record, states the correction basis and actor authority, describes the resulting state, and preserves the original record for audit.

A correction must not automatically extinguish rights already acquired by third parties.

## 7. Transferability, divisibility, and fungibility

These are not universal properties of economic positions.

A position is transferable only under an explicit rule defining eligible recipients, required consent, transfer or retention of duties, restrictions, effective time, and evidence of transfer. Associated obligations do not automatically follow a right unless the governing rule and applicable legal basis provide for that result.

A position is divisible only if subdivision preserves its meaning, minimum performance conditions, third-party rights, and applicable restrictions. A permission to access an indivisible resource does not become divisible merely because its digital representation stores a number.

Two positions may be treated as fungible only if material characteristics are proven equivalent:

\[
p_1 \sim p_2
\]

Equivalence requires, as applicable, equivalent rights, duties and responsible parties, creation and performance conditions, transfer restrictions, priority and collateral, time and lifecycle state, material risks, legal basis, and evidence/provenance requirements. Equal nominal amounts or quantities are insufficient.

## 8. Conversion between classes

A conversion from one class to another must never occur implicitly.

Examples requiring a separate basis:
- Contribution Attestation to Right to Distributed Proceeds;
- Access Right to Claim;
- Settlement Position to fulfilled obligation;
- Governance Authority to result of a valid decision;
- Collateral to satisfaction of a claim after an enforcement procedure.

Each conversion must identify the source position, target position, conversion rule, conditions, evidence, authority, effects on related positions, and failure or dispute handling.

A contribution cannot automatically become equity, reputation cannot automatically become money, and participation cannot automatically become a payment claim.

## 9. Adversarial and negative scenarios

| # | Scenario | Expected semantic behavior |
|---|---|---|
| 1 | Participation attestation is presented as a payment right | Do not infer payment without a separate basis |
| 2 | Contribution is accepted but no reward rule exists | Do not create a claim automatically |
| 3 | Units are issued without the required basis | Reject the transition or record a violation |
| 4 | One obligation is linked to conflicting claims | Detect the conflict and apply an explicit priority rule |
| 5 | A right with a non-transferable duty is transferred | Reject the transfer or retain the duty with the original party |
| 6 | An access right expires | Revoke access under the rules without rewriting history |
| 7 | Settlement is marked fulfilled without evidence | Do not recognize discharge |
| 8 | Collateral is recorded but the resource is unverified | Do not treat collateral as established |
| 9 | Two objects have equal nominal amounts but different duties | Do not treat them as fungible |
| 10 | The same contribution is submitted twice | Detect duplicate event identity under explicit deduplication rules |
| 11 | Rules change after a position is created | Apply the relevant prior version and transition conditions |
| 12 | An evidence source is revoked or found unreliable | Move affected positions into the defined review or dispute state |
| 13 | An obligated party becomes insolvent | Do not represent the digital claim as guaranteed performance |
| 14 | A reputation assessment is challenged | Preserve provenance and provide a correction process |
| 15 | An administrator changes a balance without an event or basis | Reject the unauthorized transition and preserve an audit trace |

These scenarios define expected semantics. They are not evidence that a software implementation has already been tested.

## 10. Architectural consequences

1. A DEE aggregates typed positions rather than only a generic balance.
2. Events, evidence, rights, and obligations are separate model entities.
3. Transferability, divisibility, and fungibility are specified per class and position.
4. Valuation is a separate object with method and provenance.
5. Obligation performance has its own verifiable status.
6. History correction is additive and traceable.
7. Conversion between classes is explicit and verifiable.
8. Unknown and disputed states are represented directly, not converted into zero or false success.

## 11. Open questions

Before finalizing the formal schema, investigate whether the initial classes are sufficient for the first economic scenario; whether claims need conditional and unconditional subclasses; whether ownership, equity, and proceeds rights require separate families; how priority between multiple claims is represented; how joint obligations, partial performance, and netting are modelled; how fungibility is proven; and how legal basis is represented without turning the system into a universal legal ontology.

These questions must be resolved against concrete scenarios and relevant subject-matter and legal contexts.

## 12. Next task

Construct a minimal formal model of one concrete economic scenario that includes a participant, accepted contribution, created output, a right to that output or its distribution, an obligated party, an obligation, performance evidence, default, and dispute.

Do not define universal tokenomics or a single issuance mechanism before selecting and validating that scenario.

## 13. What this document is not

DES-002 is not an exhaustive ontology of the economy, a legal taxonomy binding in every jurisdiction, a claim that all listed classes are fully independent under every legal system, a final database schema, ABI, API, or smart-contract specification, a rule that positions must be fungible, divisible, or transferable, permission to convert contribution automatically into money, equity, income, or a claim, proof that this taxonomy is novel relative to existing standards and research, or authorization to issue a token or raise funds.

---

**Status:** A preliminary taxonomy of twelve classes and their semantic distinctions is recorded. Further work requires a concrete economic scenario against which the taxonomy can be tested and reduced to the minimum sufficient model.
