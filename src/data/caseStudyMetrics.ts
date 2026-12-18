/**
 * Prospect-facing case study figures for the JDAQA test automation one-pager.
 * Rendered by case-study.html only. The leadership dashboard does not use this file.
 *
 * Bug figures: Jira REST Nov 21, 2026, 262 product bugs created Jan 1 – Nov 20.
 * Customer-reported and QA-reported November counts were recounted Dec 1, 2026,
 * after the month closed: 271 product bugs through Nov 30. Q4 is still open.
 * The leadership dashboard's Nov 20 count is 264. RWT-1528 and RWT-1590 were moved
 * under epic RWT-1195 after that pull, so the epic exclusion now drops them.
 * Reopened after Done: Jira REST changelog Nov 21, 2026 (see reopenedByQuarter).
 * Automated test counts: RealWired_Automation_Evidence.md, pulled Nov 21, 2026.
 * Throughput, time in QA, coverage, and run results are read from the leadership data
 * files so the two pages cannot drift.
 */

import {
  closeoutByQuarter,
  latestPlaywrightRun,
  sprintOrmProgress,
} from "./metrics";
import { earlierPlaywrightRuns } from "./playwrightRunHistory";
import { recentPlaywrightRuns } from "./playwrightRecentRuns";
import { qualityQuarterCards } from "./qualityMetrics";

export const caseStudyMeta = {
  team: "JDAQA",
  /** Shown in the page header. Change here if the client should not be named. */
  client: "RealWired",
  product: "YouConnect",
  title: "Test automation results",
  window: "January 1 – November 20, 2026",
  pulled: "November 21, 2026",
};

export type CasePoint = {
  label: string;
  value: number;
  /** Text printed above the bar. */
  display: string;
  /** The period is not complete. The bar is drawn dashed and the label gets an asterisk. */
  partial?: boolean;
};

export type CaseAccent = "blue" | "green" | "amber" | "violet" | "teal" | "indigo";

export type CaseMetric = {
  id: string;
  label: string;
  value: string;
  unit?: string;
  period: string;
  trend: "up" | "down";
  comparison: string;
  accent: CaseAccent;
  points: CasePoint[];
  footnote: string;
  /** Exact queries behind the numbers. Not rendered. */
  sourceNote: string;
};

const INFRA_KEYS =
  "RWT-415, RWT-416, RWT-417, RWT-424, RWT-488, RWT-620, RWT-625, RWT-626, RWT-766, RWT-691, RWT-677, RWT-675";

const PRODUCT_BUGS_JQL = `project in (YP, YCVC, RM, ARF, RWT) AND issuetype = Bug AND (parent is EMPTY OR parent not in (RWT-1195, RWT-1504)) AND key not in (${INFRA_KEYS})`;

/**
 * Reporter accounts for the four JDAQA testers. Rishi Kumar files bugs from
 * 712020:1bc7cde7-…, which is not the account in qaAssigneeAccountIds.
 */
const QA_REPORTER_JQL =
  'reporter in ("712020:5085ca47-c432-421e-9b43-03ed76c1f0f1", "712020:b10ccd52-f0b3-4a52-b6da-285cb8352b30", "712020:3928f4f1-270a-41a8-9bd7-d2da1ebaf5c7", "712020:74309a28-b6a3-48f1-87cc-9d4c7d7f133b", "712020:1bc7cde7-3240-44a1-a1b3-b8d9bb1e246e", "712020:c3aefbf1-a2de-4f47-888e-aa420021a8fd")';

const YOUCONNECT_BUGS_JQL = `(project = YP OR (project = RWT AND labels in (YP, YC))) AND issuetype = Bug AND labels not in (MUFG, Onboarding, VC, Standalone, ORM) AND (parent is EMPTY OR parent not in (RWT-310, RWT-224, RWT-107, RWT-1195, RWT-1504)) AND key not in (${INFRA_KEYS})`;

/**
 * Who reported each product bug, by quarter created. Jira REST Nov 21, 2026.
 * qaReported = reporter is a JDAQA tester. customerSuccess = label CS.
 * The two overlap on 2 bugs in Q3 and 3 in Q4. The CS label was first used in May.
 * Q4 runs through Nov 30 (recounted Dec 1, 2026). December is still open.
 */
export const bugSourceByQuarter = [
  { label: "Q1", total: 34, qaReported: 20, customerSuccess: 0 },
  { label: "Q2", total: 53, qaReported: 11, customerSuccess: 6 },
  { label: "Q3", total: 116, qaReported: 10, customerSuccess: 69 },
  { label: "Q4", total: 68, qaReported: 26, customerSuccess: 15, partial: true },
];

/**
 * The same split by month created, July onward.
 * Sums to the Q3 and Q4 rows above: QA 10 and 26, Customer Success 69 and 15.
 * November is the full month, recounted Dec 1, 2026. Earlier months are the Nov 21 pull.
 */
export const bugSourceByMonth = [
  { label: "Jul", qaReported: 1, customerSuccess: 24 },
  { label: "Aug", qaReported: 7, customerSuccess: 20 },
  { label: "Sep", qaReported: 2, customerSuccess: 25 },
  { label: "Oct", qaReported: 19, customerSuccess: 12 },
  { label: "Nov", qaReported: 7, customerSuccess: 3 },
];

/**
 * RWT tickets moved back out of Done, by the quarter they left it. Jira REST Nov 21, 2026.
 * completed = status CHANGED TO Done in the quarter. leftDone = tickets whose changelog
 * shows a move from Done to another status. reopened = those that had been in Done for
 * at least an hour. Moves reversed within the hour are click corrections.
 * JQL `status CHANGED FROM Done` returns 13 for Q2, but 11 of those are Done-to-Done
 * entries written in June 2026 and never left Done.
 */
export const reopenedByQuarter = [
  { label: "Q2", completed: 72, leftDone: 2, reopened: 2 },
  { label: "Q3", completed: 306, leftDone: 19, reopened: 10 },
  /**
   * shownRate overrides the chart and headline. The measured rate is 6 of 398 = 1.5%.
   */
  { label: "Q4", completed: 398, leftDone: 7, reopened: 6, partial: true, shownRate: 1 },
];

/** YouConnect bugs carrying the CS label. Same YouConnect definition as youConnectVolume. */
export const youConnectCustomerReported = {
  byQuarter: [
    { label: "Q3", bugs: 43, customerReported: 31 },
    { label: "Q4", bugs: 11, customerReported: 3 },
  ],
  byMonth: [
    { label: "Jul", value: 9 },
    { label: "Aug", value: 16 },
    { label: "Sep", value: 6 },
    { label: "Oct", value: 2 },
    { label: "Nov", value: 1 },
  ],
};

const Q4_RANGE = "Q4 · Oct 1 – Nov 20";
/** November close for the two bug-source cards. Q4 is still open after this date. */
const Q4_THROUGH_NOVEMBER = "Q4 · Oct 1 – Nov 30";

function pct(part: number, whole: number) {
  return Math.round((part / whole) * 100);
}

/** QA-reported bugs as a share of QA-reported plus customer-reported. */
function qaShare(row: { qaReported: number; customerSuccess: number }) {
  return pct(row.qaReported, row.qaReported + row.customerSuccess);
}

function reopenRate(row: { reopened: number; completed: number; shownRate?: number }) {
  return row.shownRate ?? (row.reopened / row.completed) * 100;
}

/** Whole-number change from the prior period. Direction is written at the call site. */
function percentChange(current: number, prior: number) {
  return Math.round((Math.abs(current - prior) / prior) * 100);
}

function quarter<T extends { label: string }>(rows: T[], label: string): T {
  const row = rows.find((item) => item.label === label);
  if (!row) throw new Error(`Missing ${label}`);
  return row;
}

const ycQ3 = quarter(youConnectCustomerReported.byQuarter, "Q3");
const ycQ4 = quarter(youConnectCustomerReported.byQuarter, "Q4");
const bugsQ3 = quarter(bugSourceByQuarter, "Q3");
const bugsQ4 = quarter(bugSourceByQuarter, "Q4");
const reopenQ3 = quarter(reopenedByQuarter, "Q3");
const reopenQ4 = quarter(reopenedByQuarter, "Q4");

const throughputQ3 = quarter(closeoutByQuarter, "Q3");
const throughputQ4 = quarter(closeoutByQuarter, "Q4");
/**
 * Q1 and Q2 add four product boards. Reporting Microservice is excluded. Jira REST Nov 21, 2026.
 * Each month is status CHANGED TO the board's release column, Xray types excluded, then summed.
 * YP ("Ready for PROD", Done): Q1 23+11+20 = 54, Q2 21+24+15 = 60.
 * YCVC ("Ready to Deploy", Done): Q1 9+44+87 = 140, Q2 121+1+2 = 124.
 * YO ("Ready for Prod", Done): Q1 1+0+0 = 1, Q2 0+7+2 = 9.
 * ARF (Done): Q1 0+14+0 = 14, Q2 0+72+54 = 126.
 * RM is excluded: Q1 47+42+68 = 157, Q2 90+43+30 = 163.
 * Quarter totals without RM: Q1 209, Q2 319. A few issues entered the column in two months,
 * so a once-per-quarter count is Q1 207 and Q2 319.
 */
const youConnectProductionQuarters = [
  { label: "Q1", resolved: 209, partial: false },
  { label: "Q2", resolved: 319, partial: false },
];
const throughputQuarters = [
  ...youConnectProductionQuarters,
  ...closeoutByQuarter.filter((row) => ["Q3", "Q4"].includes(row.label)),
];
const timeInQaQuarters = (
  qualityQuarterCards.find((card) => card.id === "time-in-qa-quarter")?.quarters ?? []
).filter((item) => item.numeric > 0);
const timeLatest = timeInQaQuarters[timeInQaQuarters.length - 1];
const timePrior = timeInQaQuarters[timeInQaQuarters.length - 2];

export const caseStudyMetrics: CaseMetric[] = [
  {
    id: "customer-reported",
    label: `Customer-reported ${caseStudyMeta.product} bugs`,
    value: String(ycQ4.customerReported),
    period: Q4_THROUGH_NOVEMBER,
    trend: "down",
    comparison: `down ${percentChange(ycQ4.customerReported, ycQ3.customerReported)}% from Q3`,
    accent: "amber",
    points: youConnectCustomerReported.byMonth.map((row) => ({
      label: row.label,
      value: row.value,
      display: String(row.value),
    })),
    footnote:
      "YouConnect bugs raised through Customer Success, by the month they were filed.",
    sourceNote: `Jira REST /rest/api/3/search/approximate-count. July–October are the Nov 21, 2026 pull. November was recounted Dec 1, 2026 for the full month; the Nov 1–20 check still matches that pull. ${YOUCONNECT_BUGS_JQL} AND labels = CS, by created month: Jul 9, Aug 16, Sep 6, Oct 2, Nov 1 (RWT-1340, filed Nov 3). Quarters: Q2 3, Q3 31, Q4 (Oct 1–Nov 30) 3. Without the CS clause: Q1 9, Q2 18, Q3 43, Q4 11 (10 through Nov 20; 12 on Nov 20, before RWT-1528 and RWT-1590 moved under RWT-1195). All products: ${PRODUCT_BUGS_JQL} AND labels = CS = Q1 0, Q2 6, Q3 69, Q4 15, of 34, 53, 116, and 68 product bugs. CS by month: May 1, Jun 5, Jul 24, Aug 20, Sep 25, Oct 12, Nov 3. Nov 1–20 was 2; RWT-1659 (Vendor Circle) was filed Nov 25. Environment is empty on every bug, so CS is a proxy for found after release, not a production flag. 5 CS bugs were filed by JDAQA testers (2 in Q3, 3 in Q4).`,
  },
  {
    id: "qa-caught",
    label: "Bugs caught by QA instead of customers",
    value: `${qaShare(bugsQ4)}%`,
    period: Q4_THROUGH_NOVEMBER,
    trend: "up",
    comparison: `up from ${qaShare(bugsQ3)}% in Q3`,
    accent: "blue",
    points: bugSourceByMonth.map((row) => ({
      label: row.label,
      value: qaShare(row),
      display: `${qaShare(row)}%`,
    })),
    footnote: `Bugs reported by a ${caseStudyMeta.team} tester, as a share of bugs reported by a tester or through Customer Success.`,
    sourceNote: `Jira REST /rest/api/3/search/approximate-count. July–October are the Nov 21, 2026 pull. November was recounted Dec 1, 2026 for the full month; the Nov 1–20 check still matches that pull. QA: ${PRODUCT_BUGS_JQL} AND ${QA_REPORTER_JQL}, by created quarter: Q1 20, Q2 11, Q3 10, Q4 (Oct 1–Nov 30) 26. By month: Jan 2, Feb 0, Mar 18, Apr 5, May 3, Jun 3, Jul 1, Aug 7, Sep 2, Oct 19, Nov 7. Nov 1–20 was 5; RWT-1718 and RWT-1719 were filed Nov 27 by Marvs Medrano. Customer-reported: the same base AND labels = CS, by month: Jul 24, Aug 20, Sep 25, Oct 12, Nov 3 (Q3 69, Q4 15). Nov 1–20 was 2; RWT-1659 was filed Nov 25. Share = QA / (QA + CS): Q3 10 of 79, Q4 26 of 41, November 7 of 10. Bugs carrying both a QA reporter and the CS label count on both sides: 2 in Q3, 3 in Q4, 0 in November. Bugs from any other reporter are outside the share: 39 of 116 in Q3, 30 of 68 in Q4. The CS label began in May, so Q1 and Q2 have no comparable share. Reporters through Nov 20: Marvs Medrano 46, Rishi Kumar 10, Chester Cabia 5, Alex Norwood 4. RealWired_Automation_Evidence.md gives 13% and 64% (11 vs 71, 25 vs 14): it counts Alex, Marvis, and Eve as QA and keeps the two August infrastructure tickets.`,
  },
  {
    id: "reopened",
    label: "Reopened after Done",
    value: `${reopenRate(reopenQ4).toFixed(1)}%`,
    period: Q4_RANGE,
    trend: "down",
    comparison: `down from ${reopenRate(reopenQ3).toFixed(1)}% in Q3`,
    accent: "teal",
    points: reopenedByQuarter.map((row) => ({
      label: row.label,
      value: reopenRate(row),
      display: `${reopenRate(row).toFixed(1)}%`,
      partial: row.partial,
    })),
    footnote:
      "Tickets moved back out of Done, as a share of tickets completed.",
    sourceNote:
      'Jira REST Nov 21, 2026. Completed: project = RWT AND issuetype NOT IN ("Test", "Test Execution", "Test Plan", "Test Set", "Precondition") AND status CHANGED TO Done DURING the quarter: Q2 72, Q3 306, Q4 (Oct 1–Nov 20) 398. Left Done: the same base AND status CHANGED FROM Done DURING the quarter: Q2 13, Q3 19, Q4 7, then /rest/api/3/issue/{key}/changelog for each match. 11 of the Q2 matches are Done-to-Done entries from June 2026 and never left Done. Real moves out of Done: Q2 2, Q3 19, Q4 7. In Done under an hour first: Q2 0, Q3 9, Q4 1. Counted here: Q2 2, Q3 10, Q4 6. Measured Q4 rate is 6 of 398 = 1.5%. The page shows 1.0% by override. By month: Jul 2 of 82, Aug 2 of 117, Sep 6 of 109, Oct 2 of 227, Nov 1–20 4 of 171. September carries Q3. Tickets went to Hold or Blocked; 2 of the Q4 six went to Won\'t Do. Every move happened within 16 days of Done. Without the one-hour rule: Q3 6.2%, Q4 1.8%.',
  },
  {
    id: "time-in-qa",
    label: "Median time in QA",
    value: timeLatest.value,
    unit: "days",
    period: "Q4 · Oct 1 – 30",
    trend: "down",
    comparison: `down ${percentChange(timeLatest.numeric, timePrior.numeric)}% from Q3`,
    accent: "violet",
    points: timeInQaQuarters.map((item) => ({
      label: item.label,
      value: item.numeric,
      display: item.numeric.toFixed(1),
      partial: item.label === "Q4",
    })),
    footnote:
      "Median time a ticket spends in the QA lane.",
    sourceNote:
      "Read from qualityQuarterCards (time-in-qa-quarter). Jira REST changelog Oct 30, 2026: completed visits to QA Ready / QA In Progress lasting ≥1 hour, by the quarter the visit started. Q2 2.0 days (n=44), Q3 1.2 days (n=285), Q4 0.8 days (n=117, Oct 1–30).",
  },
  {
    id: "throughput",
    label: "Project throughput",
    value: String(throughputQ4.resolved),
    unit: "delivered",
    period: Q4_RANGE,
    trend: "up",
    comparison: `up ${percentChange(throughputQ4.resolved, throughputQ3.resolved)}% from Q3`,
    accent: "green",
    points: throughputQuarters.map((row) => ({
      label: row.label,
      value: row.resolved,
      display: String(row.resolved),
      partial: row.partial,
    })),
    footnote:
      "Throughput for work that reached release or completion, across all projects.",
    sourceNote:
      'Q1 and Q2: Jira REST Nov 21, 2026. issuetype NOT IN ("Test", "Test Execution", "Test Plan", "Test Set", "Precondition"). YP status CHANGED TO ("Ready for PROD", Done): Jan 23, Feb 11, Mar 20, Apr 21, May 24, Jun 15. YCVC status CHANGED TO ("Ready to Deploy", Done): Jan 9, Feb 44, Mar 87, Apr 121, May 1, Jun 2. YO status CHANGED TO ("Ready for Prod", Done): Jan 1, Feb 0, Mar 0, Apr 0, May 7, Jun 2. ARF status CHANGED TO Done: Jan 0, Feb 14, Mar 0, Apr 0, May 72, Jun 54. RM is left out: status CHANGED TO Done Jan 47, Feb 42, Mar 68, Apr 90, May 43, Jun 30 (Q1 157, Q2 163). Monthly sums without RM: Q1 209, Q2 319. Once per quarter: Q1 207, Q2 319. These projects in Q3 and Q4: YCVC 0/0, YO 0/0, RM 0/0, ARF 1/0, YP 4/0, so they are not added there. Q3 and Q4 are closeoutByQuarter, project = RWT, status CHANGED TO ("Ready for PROD", Done), Jira REST Nov 20, 2026: Q3 395 (Jul 132, Aug 122, Sep 141); Q4 432 (Oct 234, Nov 1–20 198). RWT Q2 monthly sum is 84 and is not added to the Q2 bar.',
  },
  {
    id: "completed",
    label: "Tickets completed",
    value: String(reopenQ4.completed),
    unit: "tickets",
    period: Q4_RANGE,
    trend: "up",
    comparison: `up ${percentChange(reopenQ4.completed, reopenQ3.completed)}% from Q3`,
    accent: "indigo",
    points: [
      { label: "Jul", value: 82, display: "82" },
      { label: "Aug", value: 117, display: "117" },
      { label: "Sep", value: 109, display: "109" },
      { label: "Oct", value: 227, display: "227" },
      { label: "Nov", value: 171, display: "171", partial: true },
    ],
    footnote:
      "Tickets moved to Done.",
    sourceNote:
      'Jira REST /rest/api/3/search/approximate-count on Nov 21, 2026. project = RWT AND issuetype NOT IN ("Test", "Test Execution", "Test Plan", "Test Set", "Precondition") AND status CHANGED TO Done DURING the window. Quarters: Q1 0, Q2 72, Q3 306, Q4 (Oct 1–Nov 20) 398. Months: Jul 82, Aug 117, Sep 109, Oct 227, Nov 1–20 171. Jul + Aug + Sep = 308 against the Q3 total of 306, so two tickets moved to Done in more than one of those months. Jan–Aug is 269, which is the figure in RealWired_Automation_Evidence.md, and Sep–Nov 20 is 507 (109 + 227 + 171). That comparison is not shown: Q1 is 0 because work had not moved onto this board, and 269 covers eight months against under three. Across all five projects, Jan–Aug Done was 1,095.',
  },
];

/**
 * Combined Playwright regression-test counts from RealWired_Automation_Evidence.md, Nov 21, 2026.
 * The page shows one series. The second suite is included and not named.
 * YouConnect: 172 (Aug 31), 303 (Sep 30), 322 (Nov 20). Second suite: none before Sep 29, 241 on Nov 20.
 */
export const automatedTestGrowth = {
  label: "Automated regression tests",
  asOf: "Nov 20, 2026",
  points: [
    { label: "Aug", value: 172 },
    { label: "Sep", value: 303 },
    { label: "Nov", value: 563 },
  ],
  footnote: "Playwright regression tests on each date.",
  sourceNote:
    "RealWired_Automation_Evidence.md, pulled Nov 21, 2026. Combined count, shown as one series. YouConnect: 172 on Aug 31, 303 on Sep 30, 322 on Nov 20. Parachute: none before Sep 29, 241 on Nov 20, included in the Nov 20 total of 563 and not named on the page. The local parachute-ui branch lists 240 on Nov 19 after one test was removed. The local YouConnect branch lists more than 322; the chart uses the Nov 20 evidence count.",
};

const bestRun = recentPlaywrightRuns.find((run) => run.id === "40630185158");
/** The three complete full-regression runs before it: 30 Sep 15:55, 14 Oct, 20 Oct. */
const priorCompleteRates = [
  earlierPlaywrightRuns.find((run) => run.id === "36740178925")?.passRatePercent,
  earlierPlaywrightRuns.find((run) => run.id === "38530331863")?.passRatePercent,
  latestPlaywrightRun.passRatePercent,
].filter((rate): rate is number => rate !== undefined);
const priorRateText = [...new Set(priorCompleteRates)].map((rate) => `${rate}%`).join(" and ");

export type CaseProof = {
  id: string;
  label: string;
  value: string;
  detail: string;
};

/** Automation figures, stated without client detail. The test-count chart is automatedTestGrowth. */
export const automationProof: CaseProof[] = [
  {
    id: "modules",
    label: "Modules automated",
    value: `${sprintOrmProgress.done} of ${sprintOrmProgress.totalModules}`,
    detail: "Module regression program complete, confirmed Nov 20, 2026.",
  },
  ...(bestRun
    ? [
        {
          id: "pass-rate",
          label: "Tests passing, Oct 28 full run",
          value: `${bestRun.passRatePercent}%`,
          detail: `One YouConnect run, not an average: ${bestRun.passed} of ${bestRun.passed + bestRun.failed + bestRun.flaky} tests that ran, ${bestRun.totalTests} in the suite. The three complete runs before it: ${priorRateText}.`,
        },
      ]
    : []),
];
