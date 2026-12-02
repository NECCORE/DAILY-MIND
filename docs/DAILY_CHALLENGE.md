# Daily Challenge Contract

## Requirement

A daily challenge must be solvable from its published prompt and machine-verifiable under a formal rule.

## Canonical challenge record

Every challenge must define:

1. A stable ID.
2. The game date and catalog version.
3. The prompt.
4. The answer type and accepted input format.
5. The normalization rule.
6. The validation rule.
7. The solution explanation.
8. The difficulty level.
9. Tests: at least one positive case and several negative cases.

## Normalization

Normalization must be specific to the answer type. Significant characters must not be silently removed, element order must not be changed, and numbers must not be converted to approximate values. Any accepted equivalence must be part of the published rule.

## Reference challenge

Prompt: Find the next number in the sequence 2, 6, 12, 20, 30, ? under the explicitly stated rule that the differences form the sequence 4, 6, 8, 10, ...

Answer: 42.

Validation: exact integer equality after trimming surrounding whitespace. This is a test fixture, not a generator for ambiguous puzzles: the rule is stated explicitly in the prompt.

## Catalog admission criteria

- An independent reviewer can derive the answer from the prompt.
- There is no second answer under the stated rules.
- Formal validation matches the explanation.
- Tests cover boundaries and malformed input.
- Localization does not change mathematical meaning.

## What this contract is not

This contract does not permit guessing the author's intent, accepting approximate answers without an explicit rule, or relying only on an answer supplied by the client.
