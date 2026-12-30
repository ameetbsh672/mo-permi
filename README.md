# Mo Permi

Offline trainer for the driving theory test in Mauritius. 229 original questions and 109 signs.

- `npx expo start --go --lan` runs it in Expo Go (SDK 58)
- `npm test` checks the scoring, progress, backup and question files
- `npm run typecheck` and `npm run lint`

`src/lib/quiz.ts` holds all the rules and the saved data shape. Questions are in `src/content/questions.json`, sign meanings in `signs.json` and the drawings in `sign-art.ts`. To change a question, edit the JSON, update its `checked` date and run the tests.

<!-- screenshots:start -->
<table>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/learn.png" width="240" alt="Progress by topic"><br>Progress by topic</td>
    <td align="center" valign="top"><img src="docs/screenshots/practice.png" width="240" alt="Practice, ten at a time"><br>Practice, ten at a time</td>
    <td align="center" valign="top"><img src="docs/screenshots/mock.png" width="240" alt="A mock test"><br>A mock test</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/result.png" width="240" alt="Every mistake explained"><br>Every mistake explained</td>
    <td align="center" valign="top"><img src="docs/screenshots/signs.png" width="240" alt="The signs, by group"><br>The signs, by group</td>
    <td align="center" valign="top"><img src="docs/screenshots/sign.png" width="240" alt="What each sign means"><br>What each sign means</td>
  </tr>
</table>

<sub>Rendered in a browser. System controls look different on a phone.</sub>
<!-- screenshots:end -->

## How open questions were settled

- **Time limit:** the police do not publish one. The 40-minute timer is optional and is our own choice.
- **Options:** three per question, shuffled each time. The real number was not confirmed.
- **Practice questions in a mock** do not count for the score or for progress.
- **Timer running out** closes the test. Unanswered questions count as wrong in the score only.
- **Unfinished tests** can be resumed for 24 hours from the start.

## Sources

Read: Road Traffic Act 1962 (consolidated), its 2025 and 2026 amendment Acts, Construction and Use of Vehicles Regulations 2010, the police speed table and test page, and the Road Safety Unit traffic signs guide.

Not read in full, although some questions cite them: Road Traffic Regulations 1954, Pedestrian Crossings Regulations 2002, Motorways Regulations 1964, High Visibility Clothing Regulations 2013, and the Driving and Parking Directions Order 1951. The Traffic Signs Regulations 1990 were not read either: the sign questions rely on the guide. Check these first.

The start dates of the points system and the 2026 changes come from press reports.

## Before a release build

- Have a driving instructor review every question. Ask about the time limit, the number of options and who must take the test.
- The police list hand signals as a test topic. No Mauritian source was found, so there are no questions on them.
- Have a fluent speaker check the Kreol in `src/lib/i18n.ts` and the two JSON files.
- `app.json` blocks the `INTERNET` permission. A development build needs it to reach Metro, so remove that line for one.
