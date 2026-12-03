# DES-005 — Worked Economic Exchange: REA/COFRIS Mapping

**Version:** 0.1.0  
**Status:** Illustrative comparison; not a validated legal or accounting model  
**Basis:** DES-001 through DES-004  
**Language:** English

## 1. Purpose

This document tests the corrected DES conceptual layers against one simple economic exchange. The objective is not to prove that DES is superior. It is to determine whether the current proposal expresses anything that cannot already be represented using established economic-exchange concepts.

The example is deliberately small and uses fictional participants and amounts.

## 2. Scenario

Two independent business participants enter into a service exchange.

- Provider A agrees to deliver 10 accepted service units.
- Customer B agrees to pay 1,000 accounting units for the accepted service.
- Service delivery is divided into two milestones.
- The first milestone consists of 6 service units.
- Customer B accepts 5 units and disputes 1 unit.
- The remaining 4 units have not yet been delivered.
- Payment is due only for accepted service units under the assumed contract rule.
- For illustration, each accepted service unit corresponds to 100 accounting units.

The assumed contract therefore defines:
- total planned service: 10 units;
- total potential consideration: 1,000 accounting units;
- first delivery: 6 units;
- accepted first delivery: 5 units;
- disputed first delivery: 1 unit;
- undelivered remainder: 4 units;
- currently accepted consideration: 500 accounting units;
- disputed consideration: 100 accounting units;
- consideration not yet earned by delivery: 400 accounting units.

These values are assumptions of the example, not a statement of accounting or legal treatment in any jurisdiction.

## 3. Event sequence

| Step | Event | Evidence / decision | Resulting economic meaning |
|---|---|---|---|
| 1 | Agreement concluded | Authorized parties and signed agreement | Reciprocal performance commitments are established |
| 2 | Provider delivers 6 units | Delivery record and supporting evidence | Delivery event is recorded |
| 3 | Customer accepts 5 units | Acceptance record under the agreed criteria | Five units are accepted |
| 4 | Customer disputes 1 unit | Dispute notice and evidence | One unit remains disputed |
| 5 | Four units remain undelivered | Delivery schedule | Remaining performance obligation is open |
| 6 | Claim/consideration is calculated | Contract rule applied to accepted quantity | 500 units are currently due under the example rule |
| 7 | Payment is made | Payment evidence and settlement confirmation | The 500-unit accepted portion is settled |
| 8 | Dispute is resolved | Adjudication, agreement, or accepted correction | Disputed unit is accepted or rejected under the applicable process |
| 9 | Remaining service is delivered | New delivery and acceptance events | Remaining obligations are updated |
| 10 | Final reconciliation | Complete evidence and accounting reconciliation | Exchange may be closed if all obligations are fulfilled |

The sequence separates the contract relationship, delivery events, acceptance decisions, claims, payment, dispute, and final fulfillment.

## 4. REA/COFRIS conceptual representation

At a high level, an REA/COFRIS-oriented representation can describe:
- economic agents: Provider A and Customer B;
- economic resources: the service output and the consideration/payment resource;
- reciprocal commitments or performance obligations;
- economic events: service delivery, acceptance, and payment;
- resource flows and affected resource stocks;
- claims arising from an incomplete exchange;
- fulfillment of obligations over time.

The exact COFRIS treatment depends on the full ontology and applicable accounting framework. This illustrative mapping is not a substitute for the source ontology or an accounting conclusion.

The core economic structure of this scenario—agents, resources, reciprocal commitments, incomplete exchange, claims, and fulfillment—is already within the scope of established REA/COFRIS research.

## 5. DES representation

### 5.1 Participants and resources

- Participant A: Provider.
- Participant B: Customer.
- Service resource/output: 10 service units.
- Consideration resource: 1,000 accounting units.

### 5.2 Economic relationships

- A's obligation to deliver 10 service units under the acceptance criteria.
- B's obligation to pay for accepted units under the agreed rule.
- A's conditional claim to consideration for accepted performance.
- B's right to receive conforming service.
- A and B's rights and duties relating to dispute resolution.

### 5.3 Events

- Agreement execution.
- Delivery of 6 units.
- Acceptance of 5 units.
- Dispute of 1 unit.
- Payment of 500 units.
- Resolution of the disputed unit.
- Delivery and acceptance of the remaining 4 units.
- Final reconciliation.

### 5.4 Assertions and evidence

Potential evidence objects include agreement and authorization evidence, delivery records, acceptance records, dispute notice, payment confirmation, and final reconciliation record.

A signature or credential may establish the origin and integrity of an assertion. It does not independently prove that the service was actually performed or that the accepted service satisfies the contract.

### 5.5 Accounting and measurement

Separate records represent planned quantity, delivered quantity, accepted quantity, disputed quantity, undelivered quantity, calculated consideration, paid amount, remaining amount, and valuation or price basis where relevant.

The calculation must not erase the distinction between accepted, disputed, and undelivered quantities.

### 5.6 Lifecycle

The overall exchange may be open, partially fulfilled, disputed, partially settled, or closed. Individual obligations and claims have their own lifecycle states.

A single ACTIVE status for the whole exchange would be insufficient to describe all of these states.

## 6. Side-by-side mapping

| Scenario element | REA/COFRIS concept | DES layer | Is this a demonstrated DES novelty? |
|---|---|---|---|
| Provider and customer | Economic agents | A — Participants | No |
| Service and consideration | Economic resources | A — Resources | No |
| Agreement | Reciprocal commitments / exchange relationship | B — Economic relationships | No |
| Duty to deliver service | Performance obligation | B — Economic relationships | No |
| Duty to pay | Reciprocal performance obligation | B — Economic relationships | No |
| Delivery of 6 units | Economic event / resource flow | C — Events | No |
| Acceptance of 5 units | Event and fulfillment condition | C / B | No |
| Claim for accepted portion | Economic claim | B — Economic relationships | No |
| Payment of 500 | Resource transfer / fulfillment | C / E | No |
| Disputed unit | Dispute state and supporting evidence | B / D / F | No, not on current evidence |
| Remaining 4 units | Unfulfilled commitment | B / F | No |
| Evidence records | Supporting records and external evidence mechanisms | D — Evidence | Potential integration detail, not novelty |
| Rule version and actor authority | May be represented in contracts and governance mechanisms | D / Q | Not yet demonstrated as a gap |
| Machine-checkable transition admissibility | Requires comparison with existing formal models and contract verification approaches | Cross-layer | Candidate question only |

This table is a high-level comparison. It does not claim that all systems share one formal semantics or that every implementation supports every property.

## 7. What the example demonstrates

The current DES model can describe the scenario, but the core economic semantics are already expressible using REA/COFRIS concepts.

Adding the labels Digital Economic Entity, Economic Position, or Evidence Layer does not create a new economic mechanism.

The example also exposes an important modelling requirement: a single aggregate balance is inadequate to describe the exchange state. Accepted, disputed, undelivered, and settled portions must remain distinguishable. This requirement is consistent with established accounting and economic-exchange modelling.

## 8. Candidate technical question

A narrower technical question remains:

> Can the transition from one exchange state to another be represented as a formally checked operation whose admissibility depends on the exact prior state, event type, actor authority, contract/rule version, evidence requirements, and effects on every linked commitment and claim?

Candidate transitions include agreement execution, service delivery, service acceptance, service dispute, claim vesting, payment settlement, dispute resolution, and obligation fulfillment.

A future formal model would need to define:
1. preconditions for each event;
2. which actor may submit or authorize it;
3. which evidence is mandatory;
4. whether the event changes a commitment, claim, resource, or accounting state;
5. how partial fulfillment is represented;
6. how conflicting or duplicate events are handled;
7. how correction and replay work;
8. what the system can and cannot infer about the external world.

The candidate is not simply the use of smart contracts. It is the specification and verification of transition semantics and their relationship to evidence and external performance.

## 9. What this example does not establish

This example does not establish that REA or COFRIS cannot represent the scenario, that DES is more expressive, that the proposed transition model is novel, that NEC is necessary to implement it, that a blockchain is necessary, that the assumed accounting treatment is valid in a real jurisdiction, that a digital evidence record proves actual service delivery, or that the example represents a commercially viable product.

## 10. Decision and next test

The example confirms substantial semantic overlap with REA/COFRIS.

The next test must not be another broad taxonomy. It must compare the formal transition semantics.

Required next step:
- obtain and map the relevant COFRIS competency questions and formal constructs;
- express the same partial-delivery and dispute scenario in the source ontology as precisely as the available material permits;
- identify any exact transition or evidence constraint that is not represented;
- compare the candidate DES state-transition model against existing formal approaches to contracts and event-sourced accounting;
- retain the candidate only if a concrete expressiveness, correctness, or verification gap is demonstrated.

If no such gap is found, DES should become an integration/profile specification over existing ontologies and standards, not a claimed new economic ontology.

## 11. What this document is not

DES-005 is not a complete REA or COFRIS model, an accounting opinion, a legal contract template, a proof of a novel economic mechanism, a formal proof or implementation, a production state machine, or authorization to issue a coin, token, credit, or investment instrument.

---

**Status:** The first worked example confirms that the current economic semantics overlap with established economic-exchange ontologies. The next research gate is formal transition comparison, not token issuance.
