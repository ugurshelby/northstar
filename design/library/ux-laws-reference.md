# UX laws: 25 principles of behavioural UX psychology

> 25 UX laws and effects rooted in human cognition and perception, in five groups: **decision making, attention, memory, motivation, trust.** These are **behavioural, not aesthetic** rules: they hold whatever the style (brutalist, minimal, glassy), the same base layer as `universal-design-principles.md`. In one sentence: how people think decides how great products feel.

---

## Why it matters

Tools change; human behaviour does not. Knowing auto layout, variables and components is not enough without knowing **why people behave the way they do**.

---

## 1. Decision making

| # | Law | Principle |
|---|---|---|
| 1 | **Hick's Law** | More options, longer decisions. Too many options confuse. |
| 2 | **Paradox of Choice** | Too many options lower satisfaction; more is not always better. |
| 3 | **Cognitive Load** | Every element on screen has a mental cost. An unneeded element is an unneeded load. |
| 4 | **Progressive Disclosure** | Reveal complexity step by step. Do not show everything at once. |
| 5 | **Chunking** | Split information into small groups. |

**Lesson:** remove friction before adding features. The one question for every screen: is this option or element really needed?

**Pattern:** large catalogs (streaming, shopping) open categories step by step instead of showing everything at once.

---

## 2. Attention

| # | Law | Principle |
|---|---|---|
| 6 | **Von Restorff Effect** | People remember what looks different. Contrast draws attention. |
| 7 | **Visual Hierarchy** | People notice big things first. |
| 8 | **Serial Position Effect** | People remember the start and end of a list and forget the middle. |
| 9 | **Banner Blindness** | People ignore anything that looks like an ad. |
| 10 | **Fitts's Law** | Big, close targets are easier to hit. |

**Lesson:** attention is directed, not random. Put the most important item at the start or end of a sequence; avoid designs that look like ads (boxed, flashy, "sponsored"), because eyes skip them automatically.

**Pattern:** premium product pages show one large image and one heading, with no competing second focus.

---

## 3. Memory

| # | Law | Principle |
|---|---|---|
| 11 | **Miller's Law** | Working memory is limited. |
| 12 | **Recognition over Recall** | Show the options; do not make people remember them. |
| 13 | **Jakob's Law** | People expect familiar patterns. |
| 14 | **Mental Models** | Design the way people expect it to work. |
| 15 | **Consistency Principle** | Predictability builds trust. |

**Lesson:** if people must remember a lot, the UX has already failed. Showing past choices in a dropdown (recognition) always beats making people wonder what they typed (recall). Principle 4 in `universal-design-principles.md` (consistency is accessibility) is the UI form of the consistency principle.

---

## 4. Motivation

| # | Law | Principle |
|---|---|---|
| 16 | **Goal Gradient Effect** | Visible progress speeds up action. |
| 17 | **Zeigarnik Effect** | People remember unfinished tasks. |
| 18 | **Endowed Progress** | A small head start raises completion rates. |
| 19 | **Dopamine Rewards** | Small celebrations encourage coming back. |
| 20 | **Peak-End Rule** | People remember the peak and the end of an experience. |

**Lesson:** people finish faster when progress feels real. Even starting a progress bar at 10% instead of 0% (endowed progress) measurably raises completion.

**Pattern:** year-in-review summaries (goal gradient); streaks and level bars that never feel like they start from zero (endowed progress).

---

## 5. Trust

| # | Law | Principle |
|---|---|---|
| 21 | **Social Proof** | People trust people. |
| 22 | **Loss Aversion** | A loss feels stronger than a gain. |
| 23 | **Commitment and Consistency** | Small commitments lead to bigger actions. |
| 24 | **Reciprocity** | Give value first. |
| 25 | **Scarcity** | Limited availability creates urgency. |

**Lesson:** **use psychology ethically; trust compounds.** This group is the easiest to abuse (fake "only 2 left!" messages, fake social proof counters). These techniques must rest on real, verifiable data and never turn into manipulation. Manipulative conversion tactics (dark patterns) are off the table.

**Pattern:** review counts and "best seller" badges (social proof); "1 room left on these dates" warnings based on real stock (loss aversion).

---

## Cheat sheet

| Group | Laws |
|---|---|
| 1. Decision | Hick's Law · Paradox of Choice · Cognitive Load · Progressive Disclosure · Chunking |
| 2. Attention | Von Restorff · Visual Hierarchy · Serial Position · Banner Blindness · Fitts's Law |
| 3. Memory | Miller's Law · Recognition over Recall · Jakob's Law · Mental Models · Consistency |
| 4. Motivation | Goal Gradient · Zeigarnik · Endowed Progress · Dopamine Rewards · Peak-End Rule |
| 5. Trust | Social Proof · Loss Aversion · Commitment and Consistency · Reciprocity · Scarcity |

**Review this table before every new UX project.**

---

## Extra: law of proximity (Gestalt, part of attention)

Not in the 25, but kept: **things close together are seen as related; space tells what belongs with what.** It is the scientific root of the negative space principle in `universal-design-principles.md` and works with visual hierarchy.

---

## Related docs

- Hick's, Fitts's, Jakob's and Miller's laws, Von Restorff and Peak-End already appear indirectly in `universal-design-principles.md` (principle 2, cognitive load) and in `colours/60-30-10-colour-rule.md` (accent logic); this doc puts them into the full frame of 25.
- The **trust** group (social proof, scarcity, reciprocity) is usable only with real data and within an ethical frame.
- The **motivation** group complements the "honest progress" signal in `design-techniques/loading-states-process-feedback.md`: progress must be both **honest** and **motivating**; neither cancels the other.
- **Recognition over recall** is the behavioural reason behind the autofill and suggestion-list rules for forms in `platform-design.md`.

## Checklist

- [ ] Are there more options than needed at a key decision point? (Hick's, Paradox of Choice)
- [ ] Is every element on screen needed, or does it add load? (Cognitive Load)
- [ ] Is a complex feature shown at once, or revealed step by step? (Progressive Disclosure)
- [ ] Is the most important item at the start or end of a list? (Serial Position)
- [ ] Does an important UI element accidentally look like an ad? (Banner Blindness)
- [ ] Are people asked to remember something instead of choosing it? (Recognition over Recall)
- [ ] Does the progress indicator rest on real data? (Goal Gradient, Endowed Progress: honesty required)
- [ ] Do trust and urgency techniques (social proof, scarcity) rest on real data, or are they manipulative?
