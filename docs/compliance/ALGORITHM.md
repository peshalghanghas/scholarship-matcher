# Matching algorithm

Every award gets a score from 0 to 100. The score says how well the award fits the student. It does not predict the chance of winning.

```
score = round( Σ_k  weight_k × fit_k )          fit_k ∈ [0, 1], weights sum to 100
```

## Weights

| Category | Standard | With special talent |
|---|---|---|
| Academic standing | 40 | 25 |
| Household finances | 25 | 25 |
| Demographics | 20 | 15 |
| Major / field of study | 10 | 10 |
| Special talents | – | 20 |
| Interests | 5 | 5 |

The talent weights apply when the student says they have a special talent (recruited athlete, arts, competitions, major awards).

## Hard filters (run first, in `isEligible` and `scoreScholarship`)

An award is removed when:

1. its level (undergraduate / graduate) does not include the student's level
2. the student's GPA is below the award's minimum
3. the award is for certain states and the student lives elsewhere
4. the student's income bracket is above the award's cap
5. the award names ethnic groups, first-generation, disability, military or foster care and the student does not match
6. the award names fields of study and the student's field is not one of them
7. the award names a talent the student does not have
8. the award belongs to one college and the student picked a different one
9. the award is a "Sample" entry and the student has not switched samples on

## Fits

**Academic**

```
GPA fit   g = 0.5 + 0.5 × (GPA − min) / (4.0 − min)     if the award has a minimum
            = GPA / 4                                    otherwise
Test fit  t = SAT (s−400)/1200 · ACT (s−1)/35 · GRE (s−260)/80, clamped 0–1
            0.5 if no score; halved if below the award's own SAT/ACT minimum
Rank fit  r = 1 − (top% − 1)/99,  0.5 if not ranked (graduate students: 0.5)
Activity  x = min(1, number of activities / 3)

Standard:  A = 0.55 g + 0.20 t + 0.10 r + 0.15 x
Talent:    A = 0.65 g + 0.20 t + 0.15 r
```

**Finance** (only for need-based awards; merit awards = 0.5)

```
incomeFit = 1 − bracket/5        bracket 0 = under $30k … 5 = over $150k
assets lower incomeFit by 0.1 per level (0–2)
saiFit    = 1 − min(max(SAI,0)/30000, 1)
F = 0.5 × incomeFit + 0.5 × saiFit   (incomeFit alone when no SAI is given)
```

**Demographic**: 1.0 when the award has group rules and the student meets all of them, 0.5 when the award has no group rules.

**Major**: 1.0 match · 0.5 award open to all fields · 0.3 student undecided.

**Interests**: overlap ÷ min(award's interests, 2) when the award lists interests; 0.5 otherwise.

**Talent** (talent mode only): 1.0 match, 0.5 for awards that do not name a talent.

## Notes and limits

- Eligibility rules in the data are simplified. Citizenship, enrollment status, essays and recommendations are not modeled. The app tells students to confirm on the official site.
- The Student Aid Index (SAI) replaced the Expected Family Contribution (EFC) on the FAFSA.
- Weights come from the project methodology and live in `WEIGHTS_STANDARD` and `WEIGHTS_TALENT` in `src/engine/matcher.ts`. Change them there; the tests check that they sum to 100.