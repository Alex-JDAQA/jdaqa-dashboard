/**
 * Ongoing QA velocity metrics.
 * Point-in-time 6-month pre/post report frozen at git tag: point-in-time-6mo-contract
 *
 * Sources:
 * - Project throughput Jan 1–Dec 18 2026: Jira REST, project = RWT only.
 *   Excludes Xray artifacts by their real issue-type names — "Test" (not "Xray Test"),
 *   Test Execution / Test Plan / Test Set / Precondition. The green series counts
 *   status CHANGED TO ("Ready for PROD", "PROD Ready", Done) in the calendar month.
 *   The column was renamed PROD Ready. A ticket that entered under either name
 *   counts once. January–November have no PROD Ready transitions.
 *   Counted Dec 18, 2026. December is through the 18th. November is a full month.
 * - QA close-outs: assignee WAS the JDAQA accounts through October. QA Owner
 *   (customfield_10630) is empty on every one of those Done tickets. From November,
 *   a Done ticket counts once if a JDAQA account was the assignee or is the QA Owner.
 *   The developer stays the assignee. Eve as QA Owner is not in the JDAQA set.
 * - Sprint: Sprint 44 (board 271, Nov 16 – Nov 23), the single active sprint. QA tester is QA Owner (customfield_10630). Assignee stays the developer.
 * - Team: Alex Norwood, Chester Cabia, Marvis Medrano, Rishi Kumar (ORM epic RWT-107)
 * - Coverage / automation inventory: Xray + YouConnect Playwright suite
 */

import {
  ormAutomationEpic,
  ormCompletedModules,
  sprintCurrentDeliveredTickets,
  parachuteAutomationEpic,
  parachuteAutomationTasks,
  sprintInQaTickets,
  type SprintTicket,
} from "./sprintTickets";

export type { SprintTicket } from "./sprintTickets";
export {
  ormAutomationEpic,
  sprintCurrentDeliveredTickets,
  sprintDeliveredTickets,
  sprintInQaTickets,
  sprintOrmAutomationInSprint,
  isHighPriority,
} from "./sprintTickets";

export type ViewMode = "sprint" | "ytd";
export type YtdSubView = "overview" | "automation";

export const dashboardMeta = {
  title: "JDAQA Dashboard",
  partnershipStart: "January 1, 2026",
  reportingPeriod: "Sprint 44 · Nov 16 – Nov 23 · YTD through Dec 18, 2026",
  lastUpdated: "December 18, 2026",
  team: "JDAQA",
  client: "RealWired",
  archiveTag: "point-in-time-6mo-contract",
  meetingCadence: "Bi-weekly with Ed",
};

/** Account IDs for JDAQA testers.
 * Through October 2026, QA-lane close-outs use assignee WAS these ids. QA Owner is empty on every one of those Done tickets.
 * From November, a close-out also counts when QA Owner (customfield_10630) is one of these people. The developer stays the assignee.
 */
export const qaAssigneeAccountIds = [
  "712020:5085ca47-c432-421e-9b43-03ed76c1f0f1", // Alex Norwood (active)
  "712020:b10ccd52-f0b3-4a52-b6da-285cb8352b30", // Alex Norwood (legacy assignee history)
  "712020:3928f4f1-270a-41a8-9bd7-d2da1ebaf5c7", // Chester Cabia
  "712020:74309a28-b6a3-48f1-87cc-9d4c7d7f133b", // Marvis Medrano (Jira: Marvs)
  "712020:c3aefbf1-a2de-4f47-888e-aa420021a8fd", // Rishi Kumar
] as const;

export const qaTeam = [
  {
    id: "alex",
    name: "Alex Norwood",
    role: "QA lead",
    accountId: "712020:5085ca47-c432-421e-9b43-03ed76c1f0f1",
    legacyAccountIds: ["712020:b10ccd52-f0b3-4a52-b6da-285cb8352b30"],
  },
  {
    id: "chester",
    name: "Chester Cabia",
    role: "QA",
    accountId: "712020:3928f4f1-270a-41a8-9bd7-d2da1ebaf5c7",
  },
  {
    id: "marvis",
    name: "Marvis Medrano",
    role: "QA",
    accountId: "712020:74309a28-b6a3-48f1-87cc-9d4c7d7f133b",
    note: "Jira display name: Marvs Medrano",
  },
  {
    id: "rishi",
    name: "Rishi Kumar",
    role: "QA",
    accountId: "712020:c3aefbf1-a2de-4f47-888e-aa420021a8fd",
  },
] as const;

export type KpiCard = {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  change?: number;
  changeLabel?: string;
  trend?: "up" | "down" | "neutral";
  /** A decrease is the favorable move, so a down trend stays green. */
  lowerIsBetter?: boolean;
  /** Leadership target for this metric. `label` is the displayed goal, such as "10%". */
  goal?: { value: number; label: string };
  accent?: "blue" | "green" | "amber" | "violet" | "danger";
  /** One-line meaning, shown under the title. */
  description?: string;
  subtext?: string;
  /** Short context lines under the value. No trend color — used when the number moves with volume. */
  contextLines?: string[];
  /** Quarter figures replace the single hero number when set. */
  quarters?: KpiQuarter[];
  tickets?: SprintTicket[];
  ticketsLabel?: string;
};

export type KpiQuarter = {
  label: string;
  /** Display value, including a % sign when the metric is a rate. */
  value: string;
  /** Chart value. Rates are the percent number, not a fraction. */
  numeric: number;
  note?: string;
  /** Replaces the card subtext while this quarter is selected. */
  detail?: string;
  current?: boolean;
  /**
   * Full product-bug mix for this quarter, including the metric's own slice.
   * Counts sum to the quarter's product-bug total.
   */
  mix?: KpiShareSlice[];
};

export type KpiShareSlice = {
  label: string;
  count: number;
};
export type PortfolioMonth = {
  month: string;
  created: number;
  resolved: number;
  resolutionRate: number;
};

/**
 * RWT Consolidated monthly throughput. Jira REST Dec 18, 2026.
 * Xray artifacts excluded ("Test", Test Execution, Test Plan, Test Set, Precondition).
 * Created = created in the calendar month. Resolved = status CHANGED TO
 * ("Ready for PROD", "PROD Ready", Done) DURING that calendar month (last day inclusive).
 * The column was renamed PROD Ready. A ticket that entered under either name counts once.
 * December is through Dec 18. November is the full month. 113 of October's
 * 415 created tickets are the Oct 29 YC Security & Tech Debt register
 * (epic RWT-1195 plus 112 children). None of those entered Ready for PROD
 * or Done in October. Delivery for the old YP, YCVC, RM, and ARF projects
 * is tracked on this board.
 */
export const portfolioByMonth: PortfolioMonth[] = [
  { month: "Jan 26", created: 1, resolved: 0, resolutionRate: 0 },
  { month: "Feb 26", created: 1, resolved: 0, resolutionRate: 0 },
  { month: "Mar 26", created: 8, resolved: 0, resolutionRate: 0 },
  { month: "Apr 26", created: 7, resolved: 0, resolutionRate: 0 },
  { month: "May 26", created: 26, resolved: 7, resolutionRate: 27 },
  { month: "Jun 26", created: 179, resolved: 77, resolutionRate: 43 },
  { month: "Jul 26", created: 178, resolved: 132, resolutionRate: 74 },
  { month: "Aug 26", created: 256, resolved: 122, resolutionRate: 48 },
  { month: "Sep 26", created: 237, resolved: 141, resolutionRate: 59 },
  { month: "Oct 26", created: 415, resolved: 234, resolutionRate: 56 },
  { month: "Nov 26", created: 481, resolved: 327, resolutionRate: 68 },
  { month: "Dec 26", created: 265, resolved: 189, resolutionRate: 71 },
];

/** Chart window. January–April stay in the year total; RWT intake then was 17 created and none reached Ready for PROD or Done. */
export const throughputChartMonths = portfolioByMonth.filter(
  (row) => !["Jan", "Feb", "Mar", "Apr"].includes(row.month.slice(0, 3)),
);

/** Rolling portfolio entries into Ready for PROD or Done. A ticket in both columns the same month counts once. Not QA-lane specific. */
const portfolioResolvedYtd = portfolioByMonth.reduce((sum, m) => sum + m.resolved, 0);
const portfolioCreatedYtd = portfolioByMonth.reduce((sum, m) => sum + m.created, 0);

export const issueThroughputSummary = {
  avgResolvedPerMonth:
    Math.round((portfolioResolvedYtd / portfolioByMonth.length) * 10) / 10,
  totalResolvedYtd: portfolioResolvedYtd,
  totalCreatedYtd: portfolioCreatedYtd,
  resolutionRatePercent:
    Math.round((portfolioResolvedYtd / portfolioCreatedYtd) * 1000) / 10,
  /** Distinct tickets that entered Ready for PROD or Done at least once YTD. */
  uniqueReachedReadyForProdOrDoneYtd: 1141,
  /** YTD-created tickets that entered Ready for PROD or Done during the window. */
  ytdCreatedReachedReadyForProdOrDone: 1139,
  /** YTD-created tickets sitting in PROD Ready or Done on the Dec 18 count. */
  currentlyReadyForProdOrDoneOfCreatedYtd: 1075,
  period: "Jan 2026 – Dec 18, 2026",
  sourceNote:
    'Jira REST /rest/api/3/search/approximate-count on Dec 18, 2026. RWT only. Created: project = RWT AND created >= "2026-01-01" AND created < "2026-12-19" AND issuetype NOT IN ("Test", "Test Execution", "Test Plan", "Test Set", "Precondition") = 2,054. The Ready for PROD column is now named PROD Ready. Monthly series is status CHANGED TO ("Ready for PROD", "PROD Ready", Done) DURING each calendar month, so a ticket that entered under either name counts once. January–November have no PROD Ready transitions and match the Dec 10 file (Jan 0, Feb 0, Mar 0, Apr 0, May 7, Jun 77, Jul 132, Aug 122, Sep 141, Oct 234, Nov 327). December through the 18th is 189. Sum 1,229. Same-month Done-only counts are unchanged through November; December Done-only is 172. Unique YTD CHANGED TO ("Ready for PROD", "PROD Ready", Done) DURING ("2026-01-01", "2026-12-18") = 1,141. YTD-created tickets that entered the column or Done in that window = 1,139. status in ("PROD Ready", Done) among YTD-created on Dec 18 = 1,075. Current status Ready for PROD matches 0. The Dec 1–10 created slice is now 139 (135 on Dec 10). The Dec 1–10 slice of status CHANGED TO ("Ready for PROD", Done) is now 99 (94 on Dec 10); adding PROD Ready does not change that slice. parent = RWT-1195 AND created >= "2026-10-01" AND created < "2026-11-01" = 112 children; the epic itself was created Oct 29, so the October register is 113. None of those entered either column in October. parent = RWT-1195 created in November = 10. parent = RWT-1504 created in November = 13. parent = RWT-1195 created December 1–18 = 5, and 8 children entered either column in December. December created by type: Task 180, Story 22, Bug 32, Epic 19, Sub-task 12. Quarterly Ready for PROD or Done vs intake: Q1 0/10 = 0%, Q2 84/212 = 39.6%, Q3 395/671 = 58.9%, Q4 750/1,161 = 64.6% (Oct 1–Dec 18, register included). Outside the October register, October is 234/302 = 77.5%.',
};

/**
 * QA-lane resolved throughput. A ticket moved to Done in the YTD window and a
 * JDAQA tester handled it.
 * Through October the tester is assignee WAS the five JDAQA account IDs.
 * QA Owner is empty on every one of those Done tickets (0 through Oct 31).
 * From November a close-out also counts current QA Owner in those same accounts, because the
 * developer stays the assignee. A ticket that matches both is counted once.
 * Eve (account 712020:7f20ae5d-d02e-4a35-b817-73590e53fdf5) is QA Owner on other
 * tickets and is not in this set. resolutiondate is empty on most RWT tickets.
 * Jira REST Dec 18, 2026. December close-outs use the same QA Owner rule as November.
 */
export const qaResolvedJql = `project in (YP, YCVC, RM, ARF, RWT) AND status CHANGED TO Done DURING ("2026-01-01", "2026-12-18") AND ((assignee WAS "712020:5085ca47-c432-421e-9b43-03ed76c1f0f1" OR assignee WAS "712020:b10ccd52-f0b3-4a52-b6da-285cb8352b30" OR assignee WAS "712020:3928f4f1-270a-41a8-9bd7-d2da1ebaf5c7" OR assignee WAS "712020:74309a28-b6a3-48f1-87cc-9d4c7d7f133b" OR assignee WAS "712020:c3aefbf1-a2de-4f47-888e-aa420021a8fd") OR "QA Owner" in ("712020:5085ca47-c432-421e-9b43-03ed76c1f0f1", "712020:b10ccd52-f0b3-4a52-b6da-285cb8352b30", "712020:3928f4f1-270a-41a8-9bd7-d2da1ebaf5c7", "712020:74309a28-b6a3-48f1-87cc-9d4c7d7f133b", "712020:c3aefbf1-a2de-4f47-888e-aa420021a8fd")) AND issuetype NOT IN ("Test", "Test Execution", "Test Plan", "Test Set", "Precondition")`;

/** Unique tickets matching qaResolvedJql. Monthly close-outs sum to 474 (9 tickets Done in more than one month). */
const qaResolvedYtd = 465;
const qaResolvedMonths = portfolioByMonth.length;

/**
 * QA-lane flow by month. January–October closed = assignee WAS JDAQA and status CHANGED TO Done.
 * November and December closed = that assignee test OR QA Owner is a JDAQA tester. Counted once.
 * Reached QA uses the same split. Lane statuses are unused before June.
 * December is through Dec 18. November is the full month.
 */
export const qaLaneByMonth = [
  { month: "Jan 26", reachedQa: 0, closed: 2, boardDone: 79 },
  { month: "Feb 26", reachedQa: 0, closed: 4, boardDone: 111 },
  { month: "Mar 26", reachedQa: 0, closed: 59, boardDone: 175 },
  { month: "Apr 26", reachedQa: 0, closed: 48, boardDone: 232 },
  { month: "May 26", reachedQa: 0, closed: 34, boardDone: 147 },
  { month: "Jun 26", reachedQa: 49, closed: 40, boardDone: 172 },
  { month: "Jul 26", reachedQa: 88, closed: 37, boardDone: 86 },
  { month: "Aug 26", reachedQa: 51, closed: 48, boardDone: 117 },
  { month: "Sep 26", reachedQa: 65, closed: 26, boardDone: 110 },
  { month: "Oct 26", reachedQa: 75, closed: 73, boardDone: 227 },
  { month: "Nov 26", reachedQa: 53, closed: 55, boardDone: 306 },
  { month: "Dec 26", reachedQa: 40, closed: 48, boardDone: 173 },
] as const;

/** Months with a real QA-lane arrival count. Jan–May statuses were not in use. */
const qaLaneActiveMonths = qaLaneByMonth.filter((m) => m.reachedQa > 0);
const qaReachedActiveTotal = qaLaneActiveMonths.reduce((sum, m) => sum + m.reachedQa, 0);

const round1 = (n: number) => Math.round(n * 10) / 10;

const quarterDefs = [
  { label: "Q1", months: ["Jan", "Feb", "Mar"] },
  { label: "Q2", months: ["Apr", "May", "Jun"] },
  { label: "Q3", months: ["Jul", "Aug", "Sep"] },
  { label: "Q4", months: ["Oct", "Nov", "Dec"] },
] as const;

function inQuarter(monthLabel: string, months: readonly string[]) {
  return months.includes(monthLabel.slice(0, 3));
}

/** Average monthly QA-lane close-outs in each quarter. Q4 includes December 1–18. */
export const qaResolvedByQuarter = quarterDefs.map((quarter) => {
  const rows = qaLaneByMonth.filter((row) => inQuarter(row.month, quarter.months));
  const total = rows.reduce((sum, row) => sum + row.closed, 0);
  return {
    label: quarter.label,
    total,
    months: rows.length,
    avgPerMonth: rows.length ? round1(total / rows.length) : 0,
    partial: quarter.label === "Q4",
  };
});

/** Ready for PROD or Done entries ÷ tickets created, summed inside each quarter. A ticket in both columns the same month counts once. */
export const closeoutByQuarter = quarterDefs.map((quarter) => {
  const rows = portfolioByMonth.filter((row) => inQuarter(row.month, quarter.months));
  const created = rows.reduce((sum, row) => sum + row.created, 0);
  const resolved = rows.reduce((sum, row) => sum + row.resolved, 0);
  return {
    label: quarter.label,
    created,
    resolved,
    rate: created ? round1((resolved / created) * 100) : 0,
    partial: quarter.label === "Q4",
  };
});

function formatQuarterNumber(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export const qaIssueThroughputSummary = {
  avgResolvedPerMonth:
    Math.round((qaResolvedYtd / qaResolvedMonths) * 10) / 10,
  totalResolvedYtd: qaResolvedYtd,
  monthlyCloseoutsYtd: 474,
  avgReachedPerMonth:
    Math.round((qaReachedActiveTotal / qaLaneActiveMonths.length) * 10) / 10,
  reachedMonths: qaLaneActiveMonths.length,
  reachedPeriod: "Jun 2026 – Dec 18, 2026",
  period: "Jan 2026 – Dec 18, 2026",
  byQuarter: qaResolvedByQuarter,
  sourceNote:
    'Jira REST Dec 18, 2026. Close-outs January–October are assignee WAS the five JDAQA account IDs and status CHANGED TO Done, and they match the Dec 10 file: Jan 2, Feb 4, Mar 59, Apr 48, May 34, Jun 40, Jul 37, Aug 48, Sep 26, Oct 73. "QA Owner" in those accounts AND status CHANGED TO Done DURING ("2026-01-01", "2026-10-31") = 0. November DURING ("2026-11-01", "2026-11-30") is still either = 55 (assignee WAS = 45, QA Owner = 27). December DURING ("2026-12-01", "2026-12-18"): assignee WAS = 31, QA Owner = 35, either = 48. Seventeen have a QA Owner and no JDAQA assignee history: RWT-405, RWT-930, RWT-1384, RWT-1433, RWT-1498, RWT-1554, RWT-1569, RWT-1659, RWT-1663, RWT-1767, RWT-1801, RWT-1819, RWT-1839, RWT-1851, RWT-1853, RWT-1854, RWT-1881. Eve as QA Owner is not counted. Unique YTD matching qaResolvedJql = 465. Monthly close-outs sum to 474; the gap is 9 tickets that moved to Done in two months. Quarter averages: Q1 21.7 (65/3), Q2 40.7 (122/3), Q3 37 (111/3), Q4 58.7 (176/3). Reached QA January–October is unchanged: Jun 49, Jul 88, Aug 51, Sep 65, Oct 75. November reached QA is still 53. December reached QA = 40 (assignee 9, QA Owner 34).',
};

export const manualCoverageSummary = {
  testRepositoryTotal: 979,
  sprintTestingCases: 100,
  totalFormalTestCases: 979 - 100,
  youConnectCoreWorkflows: 147,
  preconditions: 26,
  reportingMicroservice: 455,
  vendorManagement: 69,
  vendorCircle: 92,
  aiReviewForms: 62,
  parachuteStandalone: 24,
  functionalTestingTotal: 875,
};

/** Year-to-date KPIs — primary leadership view for Ed */
export const ytdKpiCards: KpiCard[] = [
  {
    id: "resolved-per-quarter",
    label: "Avg QA Issues Resolved",
    value: qaIssueThroughputSummary.avgResolvedPerMonth,
    quarters: qaResolvedByQuarter.map((quarter) => ({
      label: quarter.label,
      value: formatQuarterNumber(quarter.avgPerMonth),
      numeric: quarter.avgPerMonth,
      note: quarter.partial ? "through Dec 18" : undefined,
      detail:
        quarter.label === "Q4"
          ? "Average of October (73), November (55), and December 1–18 (48). From November, a Done ticket counts once when a JDAQA tester was the assignee or is the QA Owner. The developer stays the assignee."
          : undefined,
      current: quarter.label === "Q4",
    })),
    accent: "blue",
    subtext: "Per month in the quarter",
  },
  {
    id: "resolution-rate",
    label: "Ready for PROD or Done vs Intake",
    value: issueThroughputSummary.resolutionRatePercent,
    unit: "%",
    quarters: closeoutByQuarter
      .filter((quarter) => quarter.label !== "Q1")
      .map((quarter) => ({
        label: quarter.label,
        value: `${formatQuarterNumber(quarter.rate)}%`,
        numeric: quarter.rate,
        note: quarter.partial ? "through Dec 18 · incl. register" : undefined,
        current: quarter.label === "Q4",
      })),
    accent: "green",
    subtext: "Entered either column ÷ created · RWT",
  },
];

/** @deprecated use ytdKpiCards */
export const monthlyKpiCards = ytdKpiCards;

/** @deprecated use ytdKpiCards */
export const kpiCards = ytdKpiCards;

/**
 * Delivery metrics — Sprint 44, the single active sprint (board 271).
 * Pace is measured against Sprint 43 close-outs (Nov 9–16).
 * QA Owner (customfield_10630) is who tests a ticket. Assignee stays the developer.
 */
export const sprintMeta = {
  previousSprint: {
    name: "Sprint 43",
    range: "Nov 9 – Nov 16, 2026",
    status: "closed" as const,
    deliveredItems: 25,
    deliveredStoryPoints: 0,
  },
  currentSprint: {
    name: "Sprint 44",
    range: "Nov 16 – Nov 23, 2026",
    status: "active" as const,
    /** Sprint 44 items outside Done and Won't Do */
    boardOpenItems: 154,
    /** Past To Do, and not Done or Won't Do */
    boardInFlightItems: 113,
    deliveredItems: sprintCurrentDeliveredTickets.length,
    daysElapsed: 5,
    daysTotal: 8,
  },
  sourceUrl:
    "https://realwired.atlassian.net/jira/software/c/projects/RWT/boards",
};

/** Sprint 44 column load — Jira REST Nov 20, 2026 (`sprint = 1967` by status, 186 items, Xray excluded) */
export const sprintPipeline = [
  { stage: "To Do", items: 41, meaning: "In the sprint, not started", highlight: false },
  { stage: "In Progress", items: 14, meaning: "Underway in dev", highlight: false },
  { stage: "Review", items: 31, meaning: "Code complete, in review", highlight: false },
  {
    stage: "QA Ready / QA In Progress",
    items: 1,
    meaning: "Handed to QA — primary QA load signal. Tester is the QA Owner.",
    highlight: true,
  },
  { stage: "Ready for Stage", items: 25, meaning: "Awaiting stage deploy", highlight: false },
  { stage: "Ready for PROD", items: 34, meaning: "Awaiting prod deploy", highlight: false },
  { stage: "Blocked", items: 2, meaning: "Blocked in the sprint", highlight: false },
  { stage: "Hold", items: 6, meaning: "Parked by product / client", highlight: false },
  { stage: "Won't Do", items: 11, meaning: "Closed without doing", highlight: false },
  { stage: "Done", items: 21, meaning: "Still on this sprint and Done. 42 moved to Done this window.", highlight: false },
];

const sprintPacePercent = Math.round(
  (sprintMeta.currentSprint.deliveredItems / sprintMeta.previousSprint.deliveredItems) * 100,
);

export const sprintThroughput = {
  deliveredItems: sprintMeta.currentSprint.deliveredItems,
  /** Prior sprint's close-outs — the pace benchmark */
  benchmarkItems: sprintMeta.previousSprint.deliveredItems,
  percentOfBenchmark: sprintPacePercent,
  daysElapsed: sprintMeta.currentSprint.daysElapsed,
  daysTotal: sprintMeta.currentSprint.daysTotal,
  boardInFlightItems: sprintMeta.currentSprint.boardInFlightItems,
  sourceNote:
    "Jira REST (Nov 20, 2026): `project = RWT AND issuetype NOT IN (\"Test\", \"Test Execution\", \"Test Plan\", \"Test Set\", \"Precondition\") AND status CHANGED TO Done AFTER \"2026-11-16 08:03\"` = 42. Benchmark: Sprint 43 window `status CHANGED TO Done DURING (\"2026-11-09 10:57\", \"2026-11-16 08:03\")` = 25. Jira evaluated these times in America/New_York. Sprint 44 started 2026-11-16T13:03:26Z and Sprint 43 started 2026-11-09T15:57:50Z. Sprint 44 load: 186 items, 113 in flight, 1 in QA. 11 are Won't Do. All 42 Done transitions are still Done. 21 of them are still in the Sprint 44 Done column.",
  contextNote:
    "Sprint 44 runs Nov 16 – Nov 23. Pace is measured against Sprint 43's 25 close-outs. QA Owner is who tests a ticket. The developer stays the assignee.",
};

export const sprintOrmProgress = {
  epic: ormAutomationEpic.key,
  epicTitle: ormAutomationEpic.title,
  epicUrl: ormAutomationEpic.url,
  /** Jira REST Nov 20, 2026 — `parent = RWT-107` (28 child tasks, all Done). */
  totalModules: 28,
  done: 28,
  inQa: 0,
  inProgress: 0,
  todo: 0,
  priorWindowDelivered: [],
  currentWindowDone: [],
  currentWindowInQa: [],
  currentWindowInProgress: [],
  backlogTodo: [],
  completedModules: ormCompletedModules,
  contextNote:
    "Epic RWT-107 is complete: all 28 modules are Done. No ORM automation tasks are in Sprint 44.",
};

export const sprintKpiCards: KpiCard[] = [
  {
    id: "qa-queue",
    label: "In QA Right Now",
    value: sprintInQaTickets.length,
    changeLabel: `QA Owner Alex Norwood · QA In Progress · ${sprintMeta.currentSprint.name}`,
    subtext:
      "QA Owner is who tests the ticket. The developer stays the assignee. This epic has not left the QA lane.",
    contextLines: [
      "47 Sprint 44 tickets have a QA Owner",
      "Chester Cabia 17 · Marvs Medrano 18 · eve 11 · Alex Norwood 1",
      "39 of those are already Ready for Stage or Ready for PROD",
    ],
    accent: "amber",
    tickets: sprintInQaTickets,
    ticketsLabel: "Tickets in QA",
  },
  {
    id: "sprint-delivered",
    label: `Tickets Moved to Done · ${sprintMeta.currentSprint.name}`,
    value: sprintCurrentDeliveredTickets.length,
    unit: "tickets",
    changeLabel: `Day ${sprintMeta.currentSprint.daysElapsed} of ${sprintMeta.currentSprint.daysTotal} · prior sprint closed ${sprintMeta.previousSprint.deliveredItems}`,
    accent: "green",
    tickets: sprintCurrentDeliveredTickets,
    ticketsLabel: "Tickets moved to Done",
  },
  {
    id: "bugs-sprint",
    label: "Bugs Detected in November",
    value: 19,
    changeLabel: "Nov 1–20 · 2 Done",
    subtext:
      "4 were filed after Sprint 44 opened. 4 High or Highest are still open: RWT-1586 (Highest), RWT-1528 (Highest), RWT-1590, and RWT-1407. Epic RWT-1195 added 5 more November bugs, and the Greenfield Organics sample epic RWT-1504 added 3. Neither set is in this count.",
    accent: "blue",
  },
  {
    id: "orm-automation",
    label: `Automation Tasks · ${sprintMeta.currentSprint.name}`,
    value: parachuteAutomationTasks.filter((task) => task.status !== "Done").length,
    unit: "tasks",
    changeLabel: `Epic ${parachuteAutomationEpic.key} · ${parachuteAutomationTasks.filter((task) => task.status === "Done").length}/${parachuteAutomationTasks.length} Done`,
    subtext:
      "Parachute Standalone Playwright. 17 Done, 1 in Review, 2 In Progress, 1 on Hold, 2 To Do. The epic is in the Sprint 44 QA lane, QA Owner Alex Norwood. One child, RWT-1097, is in this sprint and is In Progress.",
    accent: "violet",
    tickets: parachuteAutomationTasks,
    ticketsLabel: "RWT-953 tasks",
  },
];

export type BugTicket = {
  key: string;
  summary: string;
  status: string;
  created: string;
  reporter: string;
  url: string;
};

export type BugPeriodMetrics = {
  periodLabel: string;
  periodRange: string;
  detected: number;
  resolved: number;
  openFromPeriod: number;
  resolutionRatePercent: number | null;
  sourceNote: string;
  contextNote: string;
  tickets?: BugTicket[];
};

export const sprintBugMetrics: BugPeriodMetrics = {
  periodLabel: "November, month to date (product bugs)",
  periodRange: "Nov 1 – Nov 20, 2026",
  detected: 19,
  resolved: 2,
  openFromPeriod: 17,
  resolutionRatePercent: 11,
  sourceNote:
    "Jira REST Nov 20, 2026: project in (YP, YCVC, RM, ARF, RWT) AND issuetype = Bug AND created >= \"2026-11-01\" AND created < \"2026-11-21\" AND (parent is EMPTY OR parent not in (RWT-1195, RWT-1504)) AND issuetype NOT IN (\"Test\", \"Test Execution\", \"Test Plan\", \"Test Set\", \"Precondition\") = 19. Resolved means status is Done (2: RWT-1340, RWT-1430). Excluded: parent = RWT-1195 (5 bugs created in November) and parent = RWT-1504 (Greenfield Organics E-Commerce Platform sample epic, 3 bugs). 4 product bugs were created after Sprint 44 opened on Nov 16 at 8:03 AM ET (RWT-1586, RWT-1590, RWT-1594, RWT-1624).",
  contextNote:
    "19 product bugs through Nov 20. 2 are Done, including the High upload failure RWT-1340. 4 High or Highest are still open: RWT-1586 (Highest, United Community Bank vendor connections), RWT-1528 (Highest, non-admin user changes), RWT-1590, and RWT-1407. RWT-1433 is Ready for Stage. Separately, epic RWT-1195 has 5 November bugs, and sample epic RWT-1504 has 3. None of those 8 are in this count.",
  tickets: [
  {
    key: "RWT-1624",
    summary: "Signing: after a failed seal, the signature stays on the Technical document and Sign & finalize stays disabled, so the reviewer can't sign again (QA_Test2, potentially global)",
    status: "To Do",
    created: "2026-11-19",
    reporter: "Marvs Medrano",
    url: "https://realwired.atlassian.net/browse/RWT-1624",
  },
  {
    key: "RWT-1594",
    summary: "KReports scheduler: a report email that some recipients got shows \"Send Error\", and a resend sends it to them again",
    status: "To Do",
    created: "2026-11-18",
    reporter: "Leandro Kondo",
    url: "https://realwired.atlassian.net/browse/RWT-1594",
  },
  {
    key: "RWT-1590",
    summary: "A field turned off for mass update can still be changed by a hand-made request",
    status: "To Do",
    created: "2026-11-17",
    reporter: "Estevao",
    url: "https://realwired.atlassian.net/browse/RWT-1590",
  },
  {
    key: "RWT-1586",
    summary: "United Community Bank (UCBI): no vendors connected to Vendor Circle — client cannot vet about 1,400 vendor updates",
    status: "To Do",
    created: "2026-11-17",
    reporter: "Diego De Grandi",
    url: "https://realwired.atlassian.net/browse/RWT-1586",
  },
  {
    key: "RWT-1533",
    summary: "Review Detail: Source pane sometimes never loads the appraisal and stays on \"Loading source…\" / \"Page 1 of …\" (parachute-dev)",
    status: "To Do",
    created: "2026-11-13",
    reporter: "Alex Norwood",
    url: "https://realwired.atlassian.net/browse/RWT-1533",
  },
  {
    key: "RWT-1528",
    summary: "Non-admin users can change any user, including making themselves admin, through the Employees module",
    status: "Review",
    created: "2026-11-13",
    reporter: "Estevao",
    url: "https://realwired.atlassian.net/browse/RWT-1528",
  },
  {
    key: "RWT-1520",
    summary: "General API \"order report uploaded\" webhook not sent on report reupload or Job Manager upload",
    status: "To Do",
    created: "2026-11-13",
    reporter: "Leandro Kondo",
    url: "https://realwired.atlassian.net/browse/RWT-1520",
  },
  {
    key: "RWT-1503",
    summary: "Vendor web forms: comments can be posted on requests the vendor or reviewer isn't engaged on",
    status: "To Do",
    created: "2026-11-12",
    reporter: "Leandro Kondo",
    url: "https://realwired.atlassian.net/browse/RWT-1503",
  },
  {
    key: "RWT-1498",
    summary: "Technical workbook: \"Add finding\" saves a severity a finding does not have (\"flagged\", \"fail\", \"pass\") and no status",
    status: "To Do",
    created: "2026-11-11",
    reporter: "Marvs Medrano",
    url: "https://realwired.atlassian.net/browse/RWT-1498",
  },
  {
    key: "RWT-1435",
    summary: "Parachute Configure: a reviewer-only user sees the Technical Review Template card and gets a raw \"HttpAdapter… failed with status 403\" error (since RWT-537)",
    status: "To Do",
    created: "2026-11-10",
    reporter: "Marvs Medrano",
    url: "https://realwired.atlassian.net/browse/RWT-1435",
  },
  {
    key: "RWT-1434",
    summary: "Parachute review Activity: correcting the Review date records the raw {{review_date}} placeholder as the previous value (since RWT-872, all covers)",
    status: "To Do",
    created: "2026-11-10",
    reporter: "Marvs Medrano",
    url: "https://realwired.atlassian.net/browse/RWT-1434",
  },
  {
    key: "RWT-1433",
    summary: "Request reupload actions: Reupload Report, Reupload Report and Invoice and Reupload Invoice run from a plain GET link with no CSRF token and no role check (every bank)",
    status: "Ready for Stage",
    created: "2026-11-10",
    reporter: "Leandro Kondo",
    url: "https://realwired.atlassian.net/browse/RWT-1433",
  },
  {
    key: "RWT-1432",
    summary: "Parachute Standalone: a report replaced while a review is running gets the old report's review",
    status: "To Do",
    created: "2026-11-10",
    reporter: "Luiz Roland",
    url: "https://realwired.atlassian.net/browse/RWT-1432",
  },
  {
    key: "RWT-1430",
    summary: "Effective date of value falls back to the report date when the appraisal states none",
    status: "Done",
    created: "2026-11-10",
    reporter: "Jose Rivas",
    url: "https://realwired.atlassian.net/browse/RWT-1430",
  },
  {
    key: "RWT-1423",
    summary: "Refactor YC and VC services to resolve memory limit failures on high-license vendor imports - YC",
    status: "To Do",
    created: "2026-11-09",
    reporter: "henrique",
    url: "https://realwired.atlassian.net/browse/RWT-1423",
  },
  {
    key: "RWT-1410",
    summary: "Production RM refuses Standalone review completions (review_id required) — ship the Reporter fix, then replay the dropped orders",
    status: "To Do",
    created: "2026-11-05",
    reporter: "Luiz Roland",
    url: "https://realwired.atlassian.net/browse/RWT-1410",
  },
  {
    key: "RWT-1407",
    summary: "Vendor Letters: Preview entry point returns a request's filled-in vendor letter to anyone not logged in, looked up by sequential file number (potentially global)",
    status: "To Do",
    created: "2026-11-05",
    reporter: "eve",
    url: "https://realwired.atlassian.net/browse/RWT-1407",
  },
  {
    key: "RWT-1391",
    summary: "KReports scheduler: overlapping passes send the same scheduled report twice",
    status: "To Do",
    created: "2026-11-04",
    reporter: "eve",
    url: "https://realwired.atlassian.net/browse/RWT-1391",
  },
  {
    key: "RWT-1340",
    summary: "Banc of California formally PacWest — Upload failure on 143mb file",
    status: "Done",
    created: "2026-11-03",
    reporter: "Trey Cavaliere",
    url: "https://realwired.atlassian.net/browse/RWT-1340",
  },
  ],
};

export const sprintNarrative = {
  description:
    "Sprint 44 view focuses on QA queue depth, who the QA Owner is, quality signals (bounce-back, open High, time in QA), bugs detected this month, and Parachute automation progress.",
  highlight:
    "Sprint 44 (Nov 16 – Nov 23), day 5 of 8: 42 items moved to Done against Sprint 43's 25, 1 ticket in QA (QA Owner Alex Norwood, not a return visit), and 19 product bugs created in November through the 20th (2 Done). Parachute Playwright epic RWT-953 is 17 of 23 Done.",
  contextNote:
    "Sprint 44 is the single active sprint on board 271 (186 items). Ready for Stage / Ready for PROD is 59 tickets. The QA queue is 1. QA Owner is set on 47 sprint tickets; the developer stays the assignee. Epic RWT-1195 has 15 High or Highest bugs still not Done in this sprint, kept out of the product-bug count.",
};

export const throughputNarrative = {
  label: "Project throughput",
  description:
    "Created vs Ready for PROD or Done measures RWT Consolidated intake and tickets that entered either column. A ticket that entered both in the same month is counted once. QA-lane movement is separate.",
  highlight:
    "YTD Ready for PROD or Done vs intake is 59.8% (1,229 entries ÷ 2,054 created). November is 327 ÷ 481 (68.0%). December, through the 18th, is 189 ÷ 265 (71.3%). October is 234 ÷ 415 (56.4%). 113 of October's created tickets are the Oct 29 security register under RWT-1195, and none of them reached either column in October. Outside that register, October is 234 ÷ 302 (77.5%). Of tickets created this year, 1,139 (55.5%) reached Ready for PROD or Done at least once through Dec 18.",
  contextNote:
    "Counted Dec 18, 2026. RWT Consolidated, May–December. Green bars use status CHANGED TO (\"Ready for PROD\", \"PROD Ready\", Done) during the calendar month. The column was renamed PROD Ready; January–November have no transitions under the new name. December runs through Dec 18. November is the full month and matches the Dec 10 file. Filter excludes Xray artifacts by their real issue-type name ('Test', not 'Xray Test'). Unique tickets that reached either column YTD = 1,141; the 1,229 monthly sum counts 88 tickets in more than one month. January–April had none. December intake is 180 tasks, 22 stories, 32 bugs, 19 epics, and 12 sub-tasks. The largest December parents are RWT-1630, Disaster Recovery (31), RWT-1752, Reporter boards (21), RWT-2014, Reporter validation with Customer Support (21), and RWT-1954, hackathon workflow (16).",
};

/** Monthly bug snapshot */
export const monthlyBugMetrics: BugPeriodMetrics = {
  periodLabel: "June – mid July",
  periodRange: "Jun 1 – Jul 13, 2026",
  detected: 4,
  resolved: 7,
  openFromPeriod: 3,
  resolutionRatePercent: null,
  sourceNote:
    "Static YP Bug-type snapshot grouped by Jira Created date (detected = created in period).",
  contextNote:
    "YP Bug-type count for Jun–mid Jul (Alpine Bank order 422, Mass Update Select All, VBR Fee Quote $0 still open). Prefer sprint bug counts for Ed bi-weeklies.",
};

/** Default to sprint cadence for Ed meetings */
export const bugPeriodMetrics = sprintBugMetrics;

export type ProjectCoverageKpi = {
  id: string;
  name: string;
  shortName: string;
  overallCoveragePercent: number;
  manualCoveragePercent: number;
  /** Application-wide automation coverage */
  automationCoveragePercent: number;
  /** Critical-workflow automation coverage (when distinct from app-wide) */
  criticalWorkflowAutomationPercent?: number;
  testCases?: number;
  xrayArtifacts?: number;
  automationTests?: number;
  automationTestsPrevious?: number;
  /** Shown when tests live in another suite (e.g. YouConnect Playwright) */
  automationTestsLabel?: string;
  highlight: string;
  automationNote?: string;
};

export const projectCoverageKpis: ProjectCoverageKpi[] = [
  {
    id: "yp",
    name: "YouConnect Production",
    shortName: "YP",
    overallCoveragePercent: 95,
    manualCoveragePercent: 95,
    automationCoveragePercent: 86,
    criticalWorkflowAutomationPercent: 100,
    xrayArtifacts: 1004,
    automationTests: 294,
    automationTestsPrevious: 159,
    highlight:
      "App-wide 86% of the 28-module automation program (21 full, 6 partial, 1 none). Critical Request Lifecycle + Auth at 100% (up from 72%).",
    automationNote:
      "294 Playwright tests · 86% of in-scope modules (Full=1 / Partial=0.5 / None=0) · 100% critical workflow (Request Lifecycle + Auth). Email Templates is the open module.",
  },
  {
    id: "ycvc",
    name: "YC Vendor Circle",
    shortName: "YCVC",
    overallCoveragePercent: 88,
    manualCoveragePercent: 88,
    automationCoveragePercent: 0,
    testCases: 162,
    highlight:
      "162 manual cases across 13 feature areas — deepest in Report Submission, Credentials, and Vendor Eligibility.",
    automationNote: "Automation expansion queued behind ORM / YouConnect.",
  },
  {
    id: "rm",
    name: "Reporting Microservice",
    shortName: "RM",
    overallCoveragePercent: 85,
    manualCoveragePercent: 85,
    automationCoveragePercent: 0,
    testCases: 117,
    highlight: "117 cases across 8 areas.",
    automationNote: "Automation for RM is backlog — capacity currently on YouConnect + ORM prep.",
  },
  {
    id: "arf",
    name: "Parachute / AI Review Forms",
    shortName: "ARF",
    overallCoveragePercent: 70,
    manualCoveragePercent: 70,
    automationCoveragePercent: 100,
    testCases: 62,
    automationTestsLabel: "YouConnect suite",
    highlight:
      "YouConnect-embedded Parachute order workflow is fully automated (RWT-430 + RWT-490). 62 manual Xray cases remain for Template Editor and regression. Distinct from Parachute Standalone.",
    automationNote:
      "100% of the YouConnect Parachute order program: Order, One Step, Cancel, re-upload/revision, and Completion. Playwright lives in the YouConnect suite (not a separate ARF count). Template Editor is still manual Xray. Parachute Standalone is the card below.",
  },
  {
    id: "parachute-standalone",
    name: "Parachute Standalone",
    shortName: "PSA",
    overallCoveragePercent: 50,
    manualCoveragePercent: 50,
    automationCoveragePercent: 95,
    testCases: 24,
    highlight:
      "4 of 8 product areas have manual Xray cases (epic RWT-310), distinct from ARF: Start a Review / intake (12), in-product report view (2), Workbook Editor (4), Organization (6). Uncovered: authentication, app chrome / navigation, Reviews list, and sign & finalize. 24 cases total.",
    automationNote:
      "95% of Parachute Standalone is covered by Playwright.",
  },
];

export type BugMonth = {
  month: string;
  detected: number;
  resolved: number;
};

/**
 * YTD product-bug counts on RWT. YP, YCVC, RM, and ARF are archived.
 * Jira REST Dec 18, 2026. project = RWT AND issuetype = Bug, with the usual
 * exclusions. Resolved is status Done today.
 *
 * Detected = Created date in month; resolved = currently status Done.
 * August excludes 8 infrastructure tickets; September excludes 4.
 * October, November, and December exclude epic RWT-1195.
 * November also excludes sample epic RWT-1504.
 * January–April are zero on RWT. Those months' bugs were on the archived projects.
 */
export const bugsByMonth: BugMonth[] = [
  { month: "Jan 26", detected: 0, resolved: 0 },
  { month: "Feb 26", detected: 0, resolved: 0 },
  { month: "Mar 26", detected: 0, resolved: 0 },
  { month: "Apr 26", detected: 0, resolved: 0 },
  { month: "May 26", detected: 2, resolved: 2 },
  { month: "Jun 26", detected: 26, resolved: 10 },
  { month: "Jul 26", detected: 42, resolved: 32 },
  { month: "Aug 26", detected: 35, resolved: 22 },
  { month: "Sep 26", detected: 39, resolved: 33 },
  { month: "Oct 26", detected: 42, resolved: 29 },
  { month: "Nov 26", detected: 26, resolved: 11 },
  { month: "Dec 26", detected: 27, resolved: 6 },
];

export type BugMixSlice = {
  label: string;
  count: number;
};

export type BugBriefStat = {
  label: string;
  value: number;
  hint: string;
};

export type BugBriefLine = {
  label: string;
  issue: string;
  status: string;
};

export type BugBriefTheme = {
  id: string;
  title: string;
  count: number;
  summary: string;
  /** A few sentences on the product area these bugs sit in. */
  area?: string;
  lines: BugBriefLine[];
};

export type BugBriefWatch = {
  key: string;
  url: string;
  priority: string;
  status: string;
  summary: string;
};

/** One month's readable bug write-up. Add the next month as another entry. */
export type MonthlyBugBrief = {
  id: string;
  monthLabel: string;
  rangeLabel: string;
  detected: number;
  done: number;
  priorMonthLabel: string;
  priorMonthDetected: number;
  headline: string;
  sourceNote: string;
  stats: BugBriefStat[];
  severity: BugMixSlice[];
  pipeline: BugMixSlice[];
  themes: BugBriefTheme[];
  watch: BugBriefWatch[];
};

/**
 * Monthly product-bug reads. Jira REST Dec 18, 2026.
 * December is Dec 1–18. November is the full month.
 * Epic RWT-1195 and sample epic RWT-1504 stay out of the counts.
 */
export const monthlyBugBriefs: MonthlyBugBrief[] = [
  {
    id: "2026-12",
    monthLabel: "December 2026",
    rangeLabel: "Dec 1–18",
    detected: 27,
    done: 6,
    priorMonthLabel: "November",
    priorMonthDetected: 26,
    headline:
      "27 product bugs from Dec 1 through Dec 18, all filed in RWT. That is 8 more than the Dec 10 read of 19, and one more than November's full month of 26. Six are Done. Six High or Highest are still open, including a Highest filed today: a bank user saw another bank's request. Five bugs under the security register RWT-1195 stay out of the 27.",
    sourceNote:
      'Jira REST Dec 18, 2026: project in (YP, YCVC, RM, ARF, RWT) AND issuetype = Bug AND created >= "2026-12-01" AND created < "2026-12-19" AND (parent is EMPTY OR parent not in (RWT-1195, RWT-1504)) AND key not in the documented infra keys = 27, all RWT. The Dec 10 pull of the same query through created < "2026-12-11" was 19. Done means status Done (6: RWT-1816, RWT-1824, RWT-1885, RWT-1899, RWT-1911, RWT-1932). Severity: Highest 4, High 7, Medium 15, Low 1. Status: To Do 15, Done 6, Review 2, In Progress 2, QA Ready 1, CS Ready 1. Excluded: parent = RWT-1195 = 5 (RWT-1984 High, RWT-1812 High, RWT-1983 Medium, RWT-1980 Medium, RWT-1811 Medium). parent = RWT-1504 = 0.',
    stats: [
      { label: "Reported", value: 27, hint: "November finished at 26" },
      { label: "Done", value: 6, hint: "Three of four Highest are Done" },
      { label: "High, still open", value: 6, hint: "1 Highest and 5 High" },
      { label: "Left out", value: 5, hint: "Security register RWT-1195" },
    ],
    severity: [
      { label: "Highest", count: 4 },
      { label: "High", count: 7 },
      { label: "Medium", count: 15 },
      { label: "Low", count: 1 },
    ],
    pipeline: [
      { label: "To Do", count: 15 },
      { label: "Done", count: 6 },
      { label: "Review", count: 2 },
      { label: "In Progress", count: 2 },
      { label: "QA Ready", count: 1 },
      { label: "CS Ready", count: 1 },
    ],
    themes: [
      {
        id: "reporting",
        title: "Reporting platform",
        count: 8,
        summary: "RW Reporter boards, the bank build, the id join between Gold and the semantic layer, and Standalone reviews that are not recorded.",
        area: "Two are Done, including the High join bug.",
        lines: [
          { label: "Joins", issue: "Gold and the semantic layer compare ids with case, so a bank whose ids are uniqueidentifier loses its joins", status: "Done · High" },
          { label: "Bank build", issue: "The bank build stops on a new SQL Server volume", status: "Done" },
          { label: "Billing cycle", issue: "The period arrows leave the billing cycle", status: "To Do" },
          { label: "Parachute board", issue: "An AI review status in lower case is not counted", status: "To Do" },
          { label: "Parity", issue: "Two parity checks stop on the case bank", status: "To Do" },
          { label: "Ledger", issue: "Transaction fees in the Banks table differ from the Ledger for the cycle in progress", status: "To Do" },
          { label: "Vendor fee", issue: "The vendor fee differs from KReports in the Transaction Report and in Completed Requests", status: "To Do" },
          { label: "Standalone reviews", issue: "Reviews of banks on Parachute Standalone are not recorded, because the event has no review id", status: "Review" },
        ],
      },
      {
        id: "customer",
        title: "Customer bank",
        count: 9,
        summary: "Named-bank follow-ups, Vendor Circle mail, and a cross-bank request. One Highest is in QA Ready. None of these nine are Done.",
        lines: [
          { label: "Cross-bank", issue: "A bank user saw a request of a different bank because the request inherited the LO layout", status: "QA Ready · Highest" },
          { label: "Fifth Third", issue: "Request Property Detail Report disappears from the Property Edit menu after each deploy", status: "To Do · High" },
          { label: "Vendor Circle", issue: "Vendor update notification emails are not reaching the Vendor Credential Administrator", status: "In Progress · High" },
          { label: "State license", issue: "A new State License writes no Change Log entry", status: "CS Ready · High" },
          { label: "Zions", issue: "Task Summary dashlet shows 414 Request-URI Too Large", status: "To Do" },
          { label: "Zions save", issue: "Changing the Job Manager and the Request Type in one save sometimes leaves the new Job Manager with no assignment", status: "To Do" },
          { label: "Back button", issue: "The Back button on Create a Request creates duplicate property and request records", status: "To Do" },
          { label: "Cloned request", issue: "A cloned request with a new Request Type can be submitted with empty required fields", status: "To Do" },
          { label: "Citizens", issue: "Change Log is missing labels", status: "To Do" },
        ],
      },
      {
        id: "credentials",
        title: "Vendor credentials",
        count: 3,
        summary: "The nightly expiration and renewal jobs. All three are Done.",
        lines: [
          { label: "Exempted types", issue: "Vendor types exempted before vendor types were turned on are unapproved by the nightly job", status: "Done · Highest" },
          { label: "Not required", issue: "Vendor types are unapproved when Not required is stored only on the vendor record", status: "Done · Highest" },
          { label: "Override", issue: "Expiration and renewal jobs should use only the vendor type override", status: "Done · High" },
        ],
      },
      {
        id: "other",
        title: "Other",
        count: 7,
        summary: "Bulk bid copy, Studio, a vendor-list filter, a vendor web form, a bank file transfer, and two DevOps repair-script bugs. One Highest is Done.",
        lines: [
          { label: "Sandbox", issue: "A repair script and the seed files answer with no sign-in", status: "Done · Highest" },
          { label: "Production", issue: "The same repair script and seed files answered with no sign-in on production and dev", status: "In Progress · High" },
          { label: "File transfer", issue: "A connection dropped by CB Bank's SFTP server mid-transfer ends with an unhandled exception", status: "Review · High" },
          { label: "Vendor form", issue: "Once a report is stored, the vendor can't submit an invoice because Appraised Value and Effective Date are required", status: "To Do" },
          { label: "Bulk bid", issue: "The Bulk Bid Not Accepted email has a broken sentence and no request detail", status: "To Do" },
          { label: "Studio", issue: "Restore Default and View History return HTTP 500 on Vendor Bid Response", status: "To Do" },
          { label: "Vendor list", issue: "Specialty, Region, and Subregion filters show (0)", status: "To Do" },
        ],
      },
    ],
    watch: [
      {
        key: "RWT-2070",
        url: "https://realwired.atlassian.net/browse/RWT-2070",
        priority: "Highest",
        status: "QA Ready",
        summary: "A bank user saw a request of a different bank because the request inherited the LO layout. It happened again after YP-1281.",
      },
      {
        key: "RWT-2069",
        url: "https://realwired.atlassian.net/browse/RWT-2069",
        priority: "High",
        status: "To Do",
        summary: "Fifth Third: Request Property Detail Report disappears from the Property Edit menu after each deploy.",
      },
      {
        key: "RWT-1850",
        url: "https://realwired.atlassian.net/browse/RWT-1850",
        priority: "High",
        status: "In Progress",
        summary: "Vendor Circle update notification emails are not reaching the Vendor Credential Administrator.",
      },
      {
        key: "RWT-1907",
        url: "https://realwired.atlassian.net/browse/RWT-1907",
        priority: "High",
        status: "In Progress",
        summary: "YouConnect production and dev: the repair script and the seed files answered with no sign-in.",
      },
    ],
  },
  {
    id: "2026-11",
    monthLabel: "November 2026",
    rangeLabel: "Nov 1–30",
    detected: 26,
    done: 11,
    priorMonthLabel: "October",
    priorMonthDetected: 42,
    headline:
      "26 product bugs in November, all filed in RWT. That is 7 more than the Nov 20 read of 19, once the last ten days are included, and still under October's 42. Eleven are Done, two more than on Dec 10. Three High or Highest are still open, including United Community Bank. Ten more bugs stay out of the 26: 7 under the security register RWT-1195 and 3 under the Greenfield sample epic RWT-1504.",
    sourceNote:
      'Jira REST Dec 18, 2026: project in (YP, YCVC, RM, ARF, RWT) AND issuetype = Bug AND created >= "2026-11-01" AND created < "2026-12-01" AND (parent is EMPTY OR parent not in (RWT-1195, RWT-1504)) AND key not in the documented infra keys = 26, all RWT. The Nov 20 pull of the same query through created < "2026-11-21" was 19. Done means status Done today (11: RWT-1340, RWT-1430, RWT-1433, RWT-1498, RWT-1659, RWT-1683, RWT-1684, RWT-1685, RWT-1705, RWT-1718, RWT-1719). The two that moved to Done after Dec 10 are RWT-1433 and RWT-1659. Severity: Highest 1, High 6, Medium 17, Low 2. Status: Done 11, To Do 12, PROD Ready 1, In Progress 1, Won\'t Do 1. Excluded: parent = RWT-1195 = 7 and parent = RWT-1504 = 3.',
    stats: [
      { label: "Reported", value: 26, hint: "October's chart finished at 42" },
      { label: "Done", value: 11, hint: "RWT-1433 and RWT-1659 closed since Dec 10" },
      { label: "High, still open", value: 3, hint: "1 Highest and 2 High" },
      { label: "Left out", value: 10, hint: "7 security-register, 3 sample-epic" },
    ],
    severity: [
      { label: "Highest", count: 1 },
      { label: "High", count: 6 },
      { label: "Medium", count: 17 },
      { label: "Low", count: 2 },
    ],
    pipeline: [
      { label: "To Do", count: 12 },
      { label: "Done", count: 11 },
      { label: "PROD Ready", count: 1 },
      { label: "In Progress", count: 1 },
      { label: "Won't Do", count: 1 },
    ],
    themes: [
      {
        id: "parachute",
        title: "Parachute",
        count: 10,
        summary: "Standalone reviews, the workbook, and two report bugs that are Done.",
        area: "Four are Done, including both High report bugs.",
        lines: [
          { label: "Effective date", issue: "Falls back to the report date when the appraisal states none", status: "Done" },
          { label: "Add finding", issue: "Saves a severity a finding does not have", status: "Done" },
          { label: "Check script", issue: "check-parachute.sh is committed as non-executable", status: "Done · High" },
          { label: "Drill-down", issue: "The By bank and By request type tables do not drill down", status: "Done · High" },
          { label: "Completions", issue: "Production refuses Standalone review completions", status: "Won't Do" },
          { label: "Replaced report", issue: "A report swapped mid-review keeps the old review", status: "To Do" },
          { label: "Review date", issue: "Correcting it records the raw {{review_date}} placeholder", status: "To Do" },
          { label: "Source pane", issue: "Sometimes never loads the appraisal", status: "To Do" },
          { label: "Signing", issue: "After a failed seal, the signature stays and Sign & finalize stays disabled", status: "To Do" },
          { label: "Configure", issue: "A reviewer-only user gets a raw 403", status: "To Do" },
        ],
      },
      {
        id: "transactions",
        title: "Transactions report",
        count: 4,
        summary: "Hackathon drill-down bugs on the Transactions report. All four are Done.",
        lines: [
          { label: "Drill-down", issue: "The rows of a figure do not show the bank", status: "Done" },
          { label: "Average fee", issue: "The drill-down shows $42 while the figure shows $41.53", status: "Done" },
          { label: "Legend", issue: "Order volume has no legend", status: "Done" },
          { label: "Zero fees", issue: "Avg Realwired transaction fee counts orders with a fee of $0", status: "Done" },
        ],
      },
      {
        id: "customer",
        title: "Customer bank",
        count: 3,
        summary: "Three bugs carry the CS label. Two are Done. Two are also Vendor Circle.",
        lines: [
          { label: "Banc of California", issue: "Upload fails on a 143 MB file", status: "Done · High" },
          { label: "United Community", issue: "No vendors connected to Vendor Circle, so the client cannot vet about 1,400 updates", status: "PROD Ready · Highest" },
          { label: "Merged profiles", issue: "Save error on merged Vendor Circle profiles", status: "Done · High" },
        ],
      },
      {
        id: "other",
        title: "Other",
        count: 9,
        summary: "Scheduler, vendor letters, imports, and credential screens. Two High bugs are still To Do.",
        lines: [
          { label: "Vendor letters", issue: "Preview returns a filled-in letter to anyone not logged in", status: "To Do · High" },
          { label: "Request documents", issue: "Select save accepts calls without a signed-in user", status: "To Do · High" },
          { label: "Scheduler", issue: "Overlapping passes send the same scheduled report twice", status: "To Do" },
          { label: "Send error", issue: "A report email some recipients got shows Send Error, and a resend sends it again", status: "To Do" },
        ],
      },
    ],
    watch: [
      {
        key: "RWT-1586",
        url: "https://realwired.atlassian.net/browse/RWT-1586",
        priority: "Highest",
        status: "PROD Ready",
        summary: "United Community Bank: no vendors connected to Vendor Circle.",
      },
      {
        key: "RWT-1407",
        url: "https://realwired.atlassian.net/browse/RWT-1407",
        priority: "High",
        status: "To Do",
        summary: "Vendor Letters preview returns a request's filled-in letter to anyone not logged in.",
      },
      {
        key: "RWT-1650",
        url: "https://realwired.atlassian.net/browse/RWT-1650",
        priority: "High",
        status: "To Do",
        summary: "Request Documents Select accepts a save without a signed-in user.",
      },
    ],
  },
];

export type BugsByProject = {
  projectId: string;
  projectName: string;
  shortName: string;
  months: BugMonth[];
};

/**
 * The two live RWT boards, splitting bugsByMonth. Jira REST Dec 18, 2026.
 * Projects & Features (board 271) is project = RWT. YP + VC + Onboarding (board 236)
 * is the same bugs labeled YP, VC, Onboarding, Support, or CS.
 * The Projects & Features row is the remainder, so the two rows sum to the chart.
 * Jira `labels not in` drops unlabeled bugs, so the remainder is the RWT total
 * minus the labeled count, not that JQL.
 * Same exclusions as bugsByMonth. YP, YCVC, RM, and ARF are archived.
 */
export const bugsByProject: BugsByProject[] = [
  {
    projectId: "features",
    projectName: "Projects & Features",
    shortName: "RWT",
    months: [
      { month: "Jan", detected: 0, resolved: 0 },
      { month: "Feb", detected: 0, resolved: 0 },
      { month: "Mar", detected: 0, resolved: 0 },
      { month: "Apr", detected: 0, resolved: 0 },
      { month: "May", detected: 0, resolved: 0 },
      { month: "Jun", detected: 15, resolved: 2 },
      { month: "Jul", detected: 14, resolved: 6 },
      { month: "Aug", detected: 7, resolved: 2 },
      { month: "Sep", detected: 8, resolved: 6 },
      { month: "Oct", detected: 27, resolved: 17 },
      { month: "Nov", detected: 21, resolved: 9 },
      { month: "Dec", detected: 17, resolved: 6 },
    ],
  },
  {
    projectId: "yp-vc",
    projectName: "YP + VC + Onboarding",
    shortName: "YP+VC",
    months: [
      { month: "Jan", detected: 0, resolved: 0 },
      { month: "Feb", detected: 0, resolved: 0 },
      { month: "Mar", detected: 0, resolved: 0 },
      { month: "Apr", detected: 0, resolved: 0 },
      { month: "May", detected: 2, resolved: 2 },
      { month: "Jun", detected: 11, resolved: 8 },
      { month: "Jul", detected: 28, resolved: 26 },
      { month: "Aug", detected: 28, resolved: 20 },
      { month: "Sep", detected: 31, resolved: 27 },
      { month: "Oct", detected: 15, resolved: 12 },
      { month: "Nov", detected: 5, resolved: 2 },
      { month: "Dec", detected: 10, resolved: 0 },
    ],
  },
];

export type AutomationRunResult = {
  suite: string;
  passed: number;
  failed: number;
  flaky?: number;
  skipped: number;
  passRate: number;
  date: string;
  source: string;
  status: "passing" | "unstable" | "failing" | "planned";
  note?: string;
};

export type AutomationRunSpec = {
  file: string;
  passed: number;
  failed: number;
  flaky: number;
  skipped: number;
  note?: string;
};

/** YouConnect full regression — 2026-10-20 CI run (stage.realwired.com). */
export const latestPlaywrightRun = {
  title: "YouConnect — Playwright Run",
  subtitle: "Full regression suite · CI mode · headless · Chromium · 1 retry",
  environment: "stage.realwired.com",
  startedAt: "2026-10-20 18:55 UTC",
  durationMin: 208.4,
  totalTests: 299,
  passed: 270,
  failed: 5,
  flaky: 3,
  skipped: 21,
  passRatePercent: 97.1,
  passRateNote: "270/278 executed (excluding skipped)",
  updateNote: "Full regression on stage, 20 Oct 2026 (GitHub Actions run 39478846592). 5 failures. 1 is the same known bug, RWT-497. Zip County search (RWT-314) passed, and Parachute standalone now switches on and off on stage. Transaction Report file 10136 shows Vendor Fee 1234.56 while the request fee fields are blank, so the 6 later tests in that spec did not run. Cancel Engagement and its partial-fee invoice upload both timed out, and the disputed-report flow never opened the vendor popup. Two known defects stay quarantined and count as passed: sorting the Emails list by To, and the Vendor Letters post-delete redirect.",
  failureBreakdown: [
    {
      count: 1,
      label: "Known bug — RWT-497",
      detail: "Loan Officer still gets an Order ERIS button on a Property with no modal.",
    },
    {
      count: 1,
      label: "Transaction Report fee",
      detail: "File 10136 Vendor Fee is 1234.56 on the report and 0 on the request (partial fee and fee quote are blank, assignment Complete). The test says that can be benign when the request is a BWM order. The other 6 tests in that spec are serial, so they did not run.",
    },
    {
      count: 2,
      label: "Cancel engagement timed out",
      detail: "Cancel Engagement waited 150 seconds and the request status field never became visible. Upload Partial Fee Invoice waited 180 seconds for the search button. Cancel Engagement with a partial fee passed.",
    },
    {
      count: 1,
      label: "Disputed report",
      detail: "Asked for corrections never opened the vendor selection popup. The retry timed out loading the request list.",
    },
  ],
  flakyNote: "3 recovered on retry — Report Summary create and the revised delivery date (the page closed mid-click on a vendor link), and Revision Report Submission (the request list timed out loading).",
  reportSource: "GitHub Actions run 39478846592 · results.json · https://github.com/RealWired/YouConnect/actions/runs/39478846592",
};

export const automationRunResults: AutomationRunResult[] = [
  {
    suite: "Request Lifecycle",
    passed: 46,
    failed: 3,
    flaky: 2,
    skipped: 0,
    passRate: 90,
    date: "Oct 20 2026",
    source: "CI · stage.realwired.com",
    status: "unstable",
    note: "Cancel Engagement and the partial-fee invoice upload timed out. Disputed report never opened the vendor popup. Revision Report Submission and the revised delivery date recovered on retry",
  },
  {
    suite: "Authentication",
    passed: 21,
    failed: 0,
    flaky: 0,
    skipped: 2,
    passRate: 100,
    date: "Oct 20 2026",
    source: "CI · stage.realwired.com",
    status: "passing",
    note: "Admin, JM, and LO setup passed · 2 skipped (invalid password, lockout)",
  },
  {
    suite: "General Settings",
    passed: 8,
    failed: 0,
    flaky: 0,
    skipped: 0,
    passRate: 100,
    date: "Oct 20 2026",
    source: "CI · stage.realwired.com",
    status: "passing",
    note: "Default Filter By Status passed. Parachute standalone now switches on and off on stage",
  },
  {
    suite: "Module regression",
    passed: 195,
    failed: 2,
    flaky: 1,
    skipped: 19,
    passRate: 98,
    date: "Oct 20 2026",
    source: "CI · stage.realwired.com",
    status: "unstable",
    note: "RWT-497 is still red. Zip County Basic and Advanced Search passed. Transaction Report file 10136 Vendor Fee does not match the request. Report Summary create recovered on retry. Bulk bid send/cancel stayed skipped (opt-in)",
  },
];

export const automationRunSpecDetails: AutomationRunSpec[] = [
  {
    file: "request-lifecycle/cancel-engagement/cancel-enagement.spec.js",
    passed: 1,
    failed: 2,
    flaky: 0,
    skipped: 0,
    note: "Cancel Engagement timed out waiting for the request status. Upload Partial Fee Invoice timed out waiting for the search button. Cancel with a partial fee passed",
  },
  {
    file: "modules/eris-report/eris-report-smoke.spec.js",
    passed: 7,
    failed: 1,
    flaky: 0,
    skipped: 0,
    note: "RWT-497 canary still red — Loan Officer Order button renders, but the modal handler is missing",
  },
  {
    file: "modules/k-reports/transaction-report.spec.js",
    passed: 3,
    failed: 1,
    flaky: 0,
    skipped: 6,
    note: "File 10136 Vendor Fee is 1234.56 on the report and 0 on the request (partial fee and fee quote are blank). The test says that can be benign when the request is a BWM order. The other 6 tests are serial and did not run",
  },
  {
    file: "request-lifecycle/report-review/report-disputedANDcorrections.spec.js",
    passed: 0,
    failed: 1,
    flaky: 1,
    skipped: 0,
    note: "Asked for corrections never opened the vendor selection popup; the retry timed out loading the request list. Revision Report Submission recovered on retry",
  },
  {
    file: "modules/report-summaries/report-summaries-crud.spec.js",
    passed: 6,
    failed: 0,
    flaky: 1,
    skipped: 0,
    note: "Create from a request in review recovered on retry — the page closed mid-click on a vendor link",
  },
  {
    file: "request-lifecycle/report-submission/report-deliverydate-revised.spec.js",
    passed: 0,
    failed: 0,
    flaky: 1,
    skipped: 0,
    note: "Recovered on retry — the page closed mid-click on a vendor link",
  },
  {
    file: "fixtures/auth.setup.admin.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "fixtures/auth.setup.loan-officer.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "fixtures/auth.setup.job-manager.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "auth/forgot-password.spec.js",
    passed: 7,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "auth/forgot-username.spec.js",
    passed: 7,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "auth/login.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 2,
    note: "2 skipped (invalid password, lockout)",
  },
  {
    file: "GeneralSettings/DefaultFilterByStatus.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "GeneralSettings/ParachuteStandaloneSwitch.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
    note: "Stage accepted a valid organization ID, kept it across a new session, and switching off left the ID in place",
  },
  {
    file: "modules/api-accounts/api-accounts-crud-smoke.spec.js",
    passed: 9,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/bank-holidays/bank-holidays-crud-smoke.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/bank-holidays/bank-holidays-search-smoke.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/comments/comments-thread-presence-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/comments/comments-thread-smoke.spec.js",
    passed: 3,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/data-msa/data-msa-crud-smoke.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/documents/documents-create-validation.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/documents/documents-lifecycle-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/emails/emails-access-gate.spec.js",
    passed: 3,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/emails/emails-history-subpanel.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/emails/emails-list-smoke.spec.js",
    passed: 10,
    failed: 0,
    flaky: 0,
    skipped: 0,
    note: "Sorting by To is quarantined and counts as passed: ORDER BY to_addrs_names matches no column",
  },
  {
    file: "modules/emails/emails-resend-wiring.spec.js",
    passed: 8,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/geocode-status/geocode-status-list-search.spec.js",
    passed: 14,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/geocode-status/geocode-status-vendor-lifecycle.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/k-reports/k-reports-crud.spec.js",
    passed: 10,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/k-reports/k-reports-search.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/k-reports/k-reports-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/market-area/market-area-crud-smoke.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 1,
    note: "1 skipped — a Logical Routing rule with a blank Request Type blocks the assigned-area fallback",
  },
  {
    file: "modules/notes/notes-crud.spec.js",
    passed: 8,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/notes/notes-search-indexing.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 2,
    note: "2 skipped — Advanced Search does not render for Notes on stage",
  },
  {
    file: "modules/notes/notes-sorting.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/password-management/password-management-load-smoke.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/password-management/password-management-save-smoke.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/solicitation/solicitation-detail-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/solicitation/solicitation-list-search-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-field-templates/st-field-templates-advanced-search.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-field-templates/st-field-templates-crud.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-field-templates/st-field-templates-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-logical-routing/logical-routing-crud.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-logical-routing/logical-routing-duplicate-guard.spec.js",
    passed: 3,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/group-users-crud.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/role-permissions.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/roles-crud.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/users-crud.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/users-deactivate.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/users-list-search.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/vendor/vendor-create-edit-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/vendor/vendor-create-validation.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/vendor/vendor-search-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 1,
    note: "1 skipped — license search needs a Credentials record, out of smoke scope",
  },
  {
    file: "modules/vendor/vendor-solicitation-visibility.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 1,
    note: "1 skipped — selectability matrix needs licence and BankConfig fixtures",
  },
  {
    file: "modules/vendor-letters/vendor-letters-crud-smoke.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
    note: "Post-delete redirect is quarantined and counts as passed: delete goes to EmailTemplates instead of the Vendor Letters list",
  },
  {
    file: "modules/vendor-letters/vendor-letters-preview-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/zip-code-management/zip-code-management-regression.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
    note: "RWT-314 canaries passed — Zip County Basic and Advanced Search both returned rows",
  },
  {
    file: "modules/st-appraisal/request-list-advanced-search.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-appraisal/request-list-detail-smoke.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-appraisal/request-list-smoke.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/st-appraisal/request-list-sort-smoke.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/user-management/role-permissions-enforcement.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/View-Edit-properties/View_Edit_Properties.spec.js",
    passed: 6,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/request-creation-wizard/request-creation.spec.js",
    passed: 3,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/request-list/request-review.spec.js",
    passed: 7,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/bulk-bid/bulk-bid-lifecycle.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "modules/bulk-bid/bulk-bid-send-cancel-lifecycle.spec.js",
    passed: 0,
    failed: 0,
    flaky: 0,
    skipped: 8,
    note: "Opt-in only — mutates shared stage data, so the send/cancel chain did not run",
  },
  {
    file: "modules/st-field-templates/st-field-templates-request-integration.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-review/report-review-acceptance.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-review/report-review-approval.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-review/report-review-completion.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-review/report-review.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-review/request-complete.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/report-submission/report-submission.spec.js",
    passed: 2,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/request-actions/accept-request-onestep.spec.js",
    passed: 3,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/request-actions/accept-request-twostep.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/request-actions/reject-request-twostep.spec.js",
    passed: 1,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/vendor-solicitation/vendor-solicitation-a.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/vendor-solicitation/vendor-solicitation-b.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/vendor-solicitation/vendor-solicitation-c.spec.js",
    passed: 5,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
  {
    file: "request-lifecycle/vendor-solicitation/vendor-solicitation-d.spec.js",
    passed: 4,
    failed: 0,
    flaky: 0,
    skipped: 0,
  },
];

/**
 * YouConnect app-wide automation inventory — Sep 18 2026.
 *
 * Scope: the 28 modules in the YouConnect automation program (ORM briefs +
 * Auth + Requests + General Settings). This is not every screen in Sugar —
 * Construction, Comps, Evaluations, Workgroups, Next Request, vendor licenses /
 * types, and extra addresses are out of the program (no QA access, unused, or
 * never briefed) and are not in the denominator.
 *
 * Depth (a smoke spec is not "the module is done"):
 *   full    = 1.0  brief/contract automated (CRUD, search, or the real workflow)
 *   partial = 0.5  list/load/one-setting only, or the main product action is still manual
 *   none    = 0    no Playwright spec
 *
 * Score = 21 full + 6 partial + 1 none = 24.0 / 28 = 86%.
 * Critical stays step-binary on Request Lifecycle + Auth and is not averaged in.
 */
export type AppWideCoverageDepth = "full" | "partial" | "none";

export const youConnectAppWideAreas: {
  id: string;
  name: string;
  depth: AppWideCoverageDepth;
  note: string;
}[] = [
  { id: "requests", name: "Requests (lifecycle + list)", depth: "full", note: "Create through complete, plus list search/sort/detail" },
  { id: "auth", name: "Auth", depth: "full", note: "Login, forgot password, forgot username" },
  { id: "vendors", name: "Vendors", depth: "full", note: "Create/edit/search/validation" },
  { id: "vendor-letters", name: "Vendor letters", depth: "full", note: "CRUD + preview; PDF merge still manual" },
  { id: "properties", name: "Properties / Accounts", depth: "full", note: "List/read/create/edit/delete/search" },
  { id: "documents", name: "Documents", depth: "full", note: "Upload → search → delete" },
  { id: "notes", name: "Notes", depth: "full", note: "CRUD + search + sort" },
  { id: "comments", name: "Comments", depth: "full", note: "Request thread post/reply/delete" },
  { id: "emails", name: "Emails", depth: "full", note: "Resend tool list/search/sort/history/gate" },
  { id: "users", name: "Users / roles / groups", depth: "full", note: "CRUD, deactivate, permissions" },
  { id: "api-accounts", name: "API accounts", depth: "full", note: "CRUD + search + sort" },
  { id: "k-reports", name: "K Reports", depth: "full", note: "Build/run/search + Transaction Report" },
  { id: "report-summaries", name: "Report summaries", depth: "full", note: "Create from review, search, update, sort, delete" },
  { id: "field-templates", name: "Field templates", depth: "full", note: "CRUD + search + request integration" },
  { id: "logical-routing", name: "Logical routing", depth: "full", note: "CRUD + duplicate guard" },
  { id: "msa", name: "MSA", depth: "full", note: "CRUD + search + sort" },
  { id: "bank-holidays", name: "Bank holidays", depth: "full", note: "CRUD + search + Date Needed gray-out" },
  { id: "geocode", name: "Geocode status", depth: "full", note: "Read list + vendor geocode round trip" },
  { id: "portfolio", name: "Portfolio / projects", depth: "full", note: "List/search/detail + send/cancel" },
  { id: "bulk-bids", name: "Bulk bids", depth: "full", note: "Send/cancel lifecycle" },
  { id: "parachute", name: "AI Parachute review", depth: "full", note: "Order / one-step / cancel / completion" },
  { id: "market-area", name: "Market area", depth: "partial", note: "CRUD smoke only" },
  { id: "zip-codes", name: "Zip code management", depth: "partial", note: "Module smoke; request-picker search is still a known gap (RWT-314)" },
  { id: "solicitation-module", name: "Solicitation module list", depth: "partial", note: "List/search smoke. Bid workflow is under Requests." },
  { id: "password-mgmt", name: "Password management", depth: "partial", note: "Page load + max-length save. Policy enforcement is manual." },
  { id: "bank-config", name: "General Settings", depth: "partial", note: "Default Filter By Status only — not the rest of Bank Config" },
  { id: "eris", name: "ERIS reports", depth: "partial", note: "List/search/gates. Placing an ERIS order is out of scope." },
  { id: "email-templates", name: "Email templates", depth: "none", note: "In the program; no spec yet" },
];

/** YouConnect-embedded Parachute / AI Review (ARF) — not Parachute Standalone. */
export const arfAutomationAreas: {
  id: string;
  name: string;
  depth: AppWideCoverageDepth;
  note: string;
}[] = [
  { id: "order", name: "Order Parachute", depth: "full", note: "Admin / Tech / Both from a request · RWT-430" },
  { id: "one-step", name: "One Step Process", depth: "full", note: "One-step client order + cancel · RWT-490" },
  { id: "cancel-revision", name: "Cancel / re-upload / revision", depth: "full", note: "Cancel while running; re-upload and revision re-enable the order" },
  { id: "completion", name: "Completion", depth: "full", note: "Admin, Tech, and both — draft, download, email" },
  { id: "template-editor", name: "Template Editor", depth: "none", note: "Still manual Xray regression — not in the ORM Parachute briefs" },
];

const APP_WIDE_DEPTH_WEIGHT: Record<AppWideCoverageDepth, number> = {
  full: 1,
  partial: 0.5,
  none: 0,
};

const appWideCoverageScore = youConnectAppWideAreas.reduce(
  (sum, area) => sum + APP_WIDE_DEPTH_WEIGHT[area.depth],
  0,
);

export const appWideCoverageBreakdown = {
  areaCount: youConnectAppWideAreas.length,
  full: youConnectAppWideAreas.filter((a) => a.depth === "full").length,
  partial: youConnectAppWideAreas.filter((a) => a.depth === "partial").length,
  none: youConnectAppWideAreas.filter((a) => a.depth === "none").length,
  score: appWideCoverageScore,
  percent: Math.round((appWideCoverageScore / youConnectAppWideAreas.length) * 100),
  scopeNote:
    "28 modules in the YouConnect automation program (ORM + Auth + Requests + General Settings). Full credit for a completed contract, half for smoke, zero if there is no spec. Not Construction, Comps, Evaluations, or other surfaces outside that program.",
};

/**
 * Critical = 15 / 15 request-lifecycle steps plus auth core (login,
 * forgot-password, forgot-username) = 100%. Out of this number: skipped auth
 * negatives (invalid password, lockout). AI Parachute is in the app-wide
 * inventory, not in this critical step list.
 */
export const automationRunSummary = {
  totalPassed: latestPlaywrightRun.passed,
  totalFailed: latestPlaywrightRun.failed,
  totalFlaky: latestPlaywrightRun.flaky,
  totalSkipped: latestPlaywrightRun.skipped,
  overallPassRate: latestPlaywrightRun.passRatePercent,
  totalSpecFiles: automationRunSpecDetails.length,
  totalAutomatedTests: latestPlaywrightRun.totalTests,
  /** YouConnect application-wide automation — derived from youConnectAppWideAreas */
  appWideAutomationPercent: appWideCoverageBreakdown.percent,
  appWideAutomationPrevious: 83,
  appWideAutomationTargetPercent: 85,
  /** YouConnect critical workflow automation (Request Lifecycle + Auth) */
  criticalWorkflowLabel: "Request Lifecycle + Auth",
  criticalWorkflowAutomationMin: 100,
  criticalWorkflowAutomationMax: 100,
  criticalWorkflowAutomationMid: 100,
  criticalWorkflowAutomationPrevious: 72,
  criticalWorkflowAutomationTargetPercent: 100,
  /** @deprecated use appWideAutomationTargetPercent */
  targetAutomationPercent: 85,
  ciIntegrated: true,
  ciStatus: `${latestPlaywrightRun.title} · ${latestPlaywrightRun.startedAt} · ${latestPlaywrightRun.durationMin} min`,
  note: latestPlaywrightRun.updateNote,
};

export const automationSummary = {
  totalSpecFiles: automationRunSummary.totalSpecFiles,
  totalAutomatedTests: automationRunSummary.totalAutomatedTests,
  criticalWorkflowAutomationMin: automationRunSummary.criticalWorkflowAutomationMin,
  criticalWorkflowAutomationMax: automationRunSummary.criticalWorkflowAutomationMax,
  criticalWorkflowAutomationMid: automationRunSummary.criticalWorkflowAutomationMid,
  manualCriticalCoverage: 100,
  requestLifecycleSmoke: "Completed",
  ormAutomationStatus: `${sprintOrmProgress.done}/${sprintOrmProgress.totalModules} modules Done on RWT-107`,
  frameworksInUse: ["Playwright"],
  ciIntegrated: automationRunSummary.ciIntegrated,
  ciStatus: automationRunSummary.ciStatus,
  stabilizationFocus: [
    "PHP timing/render flake reduction",
    "Synchronization & execution reliability",
    "Lifecycle workflow consistency",
  ],
};
