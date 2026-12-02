# DAILY MIND — Product Specification

## Purpose

DAILY MIND is a short daily intellectual game for Reddit. Each calendar day has one shared challenge that participants solve independently and can then compare through verifiable results.

## Core game loop

1. A player opens the daily Reddit game post.
2. The challenge is shown without its hidden answer.
3. The player enters an answer and submits an attempt.
4. The system validates the answer using the challenge's canonical rule.
5. The player receives the result and can share it.
6. The solution explanation becomes available after the challenge is completed.

The target session duration is 2–5 minutes. This is a product goal, not an artificial engine constraint.

## Challenge requirements

- Clear wording without ambiguity.
- One verifiable answer, or an explicitly defined set of valid answers.
- An explanation that allows the result to be checked.
- A difficulty estimate and expected solving time.
- No dependence on random client-side state.
- Localization must remain separate from mathematical semantics.

## Fair competition

Correctness and speed are separate dimensions. Correctness is validated first; time may only be used as an additional ranking criterion. The server timestamp is authoritative. Retrying a request, refreshing the page, or reopening a post must not create extra attempts or improve a result.

## Product metrics

The first stage measures daily game opens, started attempts, completions, answer accuracy, next-day return rate, and reports of ambiguous wording. Post views must not be represented as the number of players.

## What this project is not

DAILY MIND is not a Wordle clone, a random riddle collection, a gambling game, or a competition where the outcome is determined only by network speed or device performance.
