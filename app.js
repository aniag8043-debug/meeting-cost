/* Naengsu Studio · Micro web tool 07
 * 2027 Meeting Cost & Agenda Timer (A4)
 * 100% client-side: no network requests, no cookies, no tracking.
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var LS_KEY = 'naengsu-meeting-cost-07-v1';
  var MAX_ROLES = 10;
  var MAX_AGENDA = 8;
  var RATE_KRW = 1400;
  var TITLE_MAX = 48;
  var FACIL_MAX = 40;
  var ROLE_NAME_MAX = 30;
  var PRESENTER_MAX = 24;
  var RECURRENCES = ['weekly', 'biweekly', 'monthly', 'once'];
  var PRESETS = ['team', 'exec'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var uidSeq = 0;
  function makeId() {
    uidSeq += 1;
    return 'm' + uidSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ============================================================
   *  Small helpers
   * ============================================================ */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function trimStr(v) { return (v == null ? '' : String(v)).trim(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function fill(tpl, map) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? String(map[k]) : m;
    });
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function currencyOf(lang) { return lang === 'ko' ? 'krw' : 'usd'; }
  function symOf(cur) { return cur === 'krw' ? '₩' : '$'; }
  function fmtMoney(n) {
    var v = num(n);
    if (state && state.currency === 'krw') {
      return '₩' + Math.round(v).toLocaleString('en-US');
    }
    return '$' + (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtToday(lang) {
    var d = new Date();
    if (lang === 'ko') return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    return MONTHS_EN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.floor(num(sec)));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return h + ':' + pad2(m) + ':' + pad2(s);
    return pad2(m) + ':' + pad2(s);
  }
  function fmtTimebox(min) {
    var m = Math.max(0, Math.round(num(min)));
    return (m < 10 ? '0' + m : '' + m) + ':00';
  }
  function convertAmount(v, from, to) {
    if (v == null) return v;
    var n = Number(v); if (!isFinite(n)) return v;
    if (from === 'usd' && to === 'krw') return Math.round(n * RATE_KRW / 100) * 100;
    if (from === 'krw' && to === 'usd') return Math.round(n / RATE_KRW * 100) / 100;
    return n;
  }

  /* ============================================================
   *  i18n dictionary — ui + presets
   * ============================================================ */
  var DICT = {
    /* ---------------------------------------------------------- EN */
    en: {
      ui: {
        'meta.title': '2027 Meeting Cost & Agenda Timer — Free A4 PDF & CSV — Naengsu Studio',
        'meta.desc': 'Free in-browser meeting cost calculator and timebox agenda timer: enter attendees by headcount or up to 10 role rates, planned minutes and weekly recurrence to see the cost per meeting, per month and per year — plus a live timer counting the spend per second. Build an agenda of up to 8 items with overrun warning, print one A4 page, export JSON & CSV. EN / 한국어 toggle with $ / ₩. No sign-up.',

        'band.text': 'Launch Special — 50% Off Naengsu Studio Guides',
        'band.codePrefix': 'Code',
        'band.auto': 'auto-applied',

        'nav.build': 'Cost & timer',
        'nav.resources': 'More',
        'nav.hub': 'Hub ↗',
        'nav.langAria': 'Language',

        'hero.eyebrow': 'Naengsu Studio · Free micro tool 07',
        'hero.title': 'Meetings cost money. <em>Watch it tick.</em>',
        'hero.lede': 'Type who is in the room and how long the meeting runs — the page turns headcount or role rates into a cost per meeting, per month and per year, then counts the spend up second by second while a live timer runs. Build a timeboxed agenda of up to 8 items, check them off as you go, print one clean A4 sheet, or export JSON and CSV. Everything stays in your browser.',
        'hero.pill1': 'Headcount or role rates (up to 10)',
        'hero.pill2': 'Live per-second cost timer',
        'hero.pill3': 'Timeboxed agenda (up to 8)',
        'hero.pill4': 'EN / 한 live toggle with $ / ₩',
        'hero.pill5': 'A4 print · JSON · CSV',
        'hero.cta1': 'Open the timer',

        'ed.kicker': '01 — Cost & timer',
        'ed.title': 'Price the hour. <em>Timebox the agenda.</em>',
        'ed.sub': 'A calm one-page meeting cost sheet: load an example or enter the people, the planned minutes and whether it repeats. The live timer turns elapsed time into money, the agenda builder warns you when the timebox overflows, and the sheet prints on a single A4 page.',

        'step.profile': '1 · Meeting profile',
        'f.titleLabel': 'Meeting title',
        'f.optional': 'optional',
        'f.titlePh': 'e.g., Weekly Team Sync',
        'f.facilitatorLabel': 'Facilitator',
        'f.preparedPh': 'e.g., Minsoo Kim',
        'f.currencyNote': 'Currency follows the language toggle: EN shows $ (USD), 한 shows ₩ (KRW) — approx. ₩1,400 = $1.',

        'step.presets': '2 · Example presets',
        'ed.presetHint': 'One click fills a complete meeting — edit anything after.',

        'step.setup': '3 · People & time',
        'ed.modeHeadcount': 'By headcount',
        'ed.modeRole': 'By role',
        'ed.headcountLabel': 'Attendees',
        'ed.avgRateLabel': 'Average hourly cost',
        'ed.rolesLabel': 'Roles & hourly cost',
        'ed.addRole': '+ Add role',
        'ed.roleHint': 'Up to 10 roles. Hourly cost = fully loaded cost per hour (salary ÷ hours, plus overhead).',
        'ed.roleNameLabel': 'Role',
        'ed.roleCountLabel': 'People',
        'ed.roleRateLabel': 'Hourly',
        'ed.roleNamePh': 'Role name',
        'role.delAria': 'Delete role {n}',
        'role.delTitle': 'Delete',
        'ed.durationLabel': 'Planned duration (minutes)',
        'ed.recurrenceLabel': 'Repeats',
        'ed.recurrenceHint': 'Weekly = ×4.33 a month · ×52 a year. Biweekly = ×26 a year. One-time counts as a single meeting.',
        'ed.burnText': 'Burn rate: <strong>{h}</strong> / hr · <strong>{m}</strong> / min · <strong>{s}</strong> / sec · <strong>{n}</strong> people',

        'step.agenda': '4 · Timeboxed agenda',
        'ed.addAgenda': '+ Add agenda item',
        'ed.agendaHint': 'Up to 8 items. Check an item when it is done — the first unchecked item is the current topic.',
        'ed.agendaTitlePh': 'Agenda topic',
        'ed.agendaMinLabel': 'Min',
        'ed.agendaPresenterLabel': 'Presenter',
        'ed.agendaPresenterPh': 'Presenter',
        'agenda.doneAria': 'Mark agenda {n} done',
        'agenda.delAria': 'Delete agenda {n}',
        'agenda.delTitle': 'Delete',
        'ed.agendaTotal': 'Agenda total {a} min of {p} min planned',
        'ed.agendaBuffer': '✓ {b} min buffer',
        'ed.agendaOver': '⚠ Over by {o} min',
        'ed.reset': 'Reset',
        'ed.saved': 'Saved automatically',
        'ed.savedAt': 'Saved · {time}',
        'ed.resetAsk': 'Clear the meeting and start again with a blank sheet?',
        'ed.resetToast': 'Cleared.',

        'prev.kicker': 'Live preview',
        'prev.meta': '{n} attendees · {m} / meeting · {y} / yr',
        'prev.exportJson': 'Export JSON',
        'prev.exportCsv': 'Export CSV',
        'prev.print': '🖨️ Print / Save as PDF',

        'timer.kicker': 'Live timer',
        'timer.start': '▶ Start',
        'timer.pause': '⏸ Pause',
        'timer.reset': '↺ Reset',
        'timer.statusReady': 'Ready',
        'timer.statusRunning': 'Running',
        'timer.statusPaused': 'Paused',
        'timer.statusOver': 'Over time',
        'timer.elapsedLabel': 'Elapsed cost',
        'timer.ofBudget': 'of {b} budget · {p}%',
        'timer.perMin': 'per minute',
        'timer.perSec': 'per second',
        'timer.timebox': 'timebox',
        'timer.overChip': 'Over by {t}',
        'timer.meta': '{title} · {n} attendees · {h} / hr',
        'timer.nowLabel': 'Now',
        'timer.nowNone': 'No agenda items yet — add one below.',
        'timer.nowAllDone': 'Every agenda item is checked off.',
        'timer.nowRemaining': '{t} left in this item',
        'timer.nowOver': 'Over this item by +{t}',
        'timer.nowStarts': 'starts in {t}',

        'rec.weekly': 'Weekly',
        'rec.biweekly': 'Every 2 weeks',
        'rec.monthly': 'Monthly',
        'rec.once': 'One-time',
        'recMult.weekly': '· ×4.33 / mo · ×52 / yr',
        'recMult.biweekly': '· ×2.17 / mo · ×26 / yr',
        'recMult.monthly': '· ×12 / yr',
        'recMult.once': '· one-off',

        'stats.title': 'At a glance',
        'stats.perMeeting': 'Per meeting',
        'stats.monthly': 'Monthly',
        'stats.annual': 'Annual',
        'stats.note': 'Cost per meeting, monthly and annualised at the selected recurrence. Saved only in this browser.',

        'how.title': 'How to use it',
        'how.step1': 'Load a preset or enter the meeting title, then choose headcount or role rates and the planned minutes.',
        'how.step2': 'Pick the recurrence. The sheet updates live: cost per meeting, monthly, annual, per-minute and per-second rates.',
        'how.step3': 'Press Start and the timer counts the real cost per second. Pause or reset any time; the agenda’s current item follows the first unchecked box.',
        'how.step4': 'Add up to 8 agenda items — an overrun badge appears when they exceed the planned time. Print one A4 page or export JSON / CSV.',
        'how.tip': 'Print tip: turn off “Headers and footers” in your browser’s print dialogue for the cleanest page. Everything you type is saved only in this browser.',

        'done.title': 'Timeboxed. Now protect the hour.',
        'done.sub': 'The free Monday Reset & 3-Line Meeting Summary pack pairs perfectly with this timer — a 20-minute reset, weekly timeblock and 3-line meeting wrap. For the full budget system, our paid 09 guide is $3.50 with LAUNCH50.',
        'done.cta1': 'Audit System · $3.50 →',
        'done.cta2': 'Free Monday Reset pack →',

        'sheet.kicker': '2027 Meeting Cost & Agenda',
        'sheet.tool': 'TOOL 07 · NAENGSU STUDIO',
        'sheet.tagLang': 'EN · $',
        'sheet.meeting': 'Meeting',
        'sheet.meetingPh': 'Meeting title (optional)',
        'sheet.facilitator': 'Facilitator',
        'sheet.facilitatorPh': 'Facilitator (optional)',
        'sheet.date': 'Date',
        'sheet.kpiMeeting': 'Cost / meeting',
        'sheet.kpiMonthly': 'Monthly',
        'sheet.kpiAnnual': 'Annual',
        'sheet.kpiPerMin': 'Per minute',
        'sheet.subline': '{n} attendees · {h} / hr · {s} / sec · {rec} {mult}',
        'sheet.peopleTitle': 'Participants & cost',
        'sheet.peopleNote': '{n} people · {h} / hr',
        'sheet.colNo': '#',
        'sheet.colRole': 'Role',
        'sheet.colPeople': 'People',
        'sheet.colHourly': 'Hourly',
        'sheet.colCost': 'Cost / meeting',
        'sheet.totalPeople': 'Total · {n} people',
        'sheet.avgRole': 'Average attendee',
        'sheet.noRoles': 'No roles yet — add one on the left or switch to headcount.',
        'sheet.agendaTitle': 'Timeboxed agenda',
        'sheet.agendaNote': '{a} of {p} min',
        'sheet.agendaTotal': 'Agenda total · {a} min of {p} min',
        'sheet.agendaBuffer': '✓ {b} min buffer',
        'sheet.agendaOver': '⚠ Over by {o} min',
        'sheet.agendaEmpty': 'No agenda items yet.',
        'sheet.colTopic': 'Agenda topic',
        'sheet.colMin': 'Min',
        'sheet.colPresenter': 'Presenter',
        'sheet.colDone': 'Done',
        'sheet.nowTag': 'Now',
        'sheet.timerTitle': 'Live timer',
        'sheet.timerBudget': 'of {b} budget · {p}%',
        'sheet.timerNotStarted': 'Timer not started',
        'sheet.foot': 'Free Meeting Cost & Agenda Timer · estimates only',
        'sheet.tableHint': 'Swipe the table sideways →',

        'toast.preset': '{name} example loaded.',
        'toast.exportJson': 'JSON exported.',
        'toast.exportCsv': 'CSV exported.',
        'toast.deletedRole': 'Role removed.',
        'toast.deletedAgenda': 'Agenda item removed.',

        'csv.title': '2027 Meeting Cost & Agenda',
        'csv.meeting': 'Meeting',
        'csv.facilitator': 'Facilitator',
        'csv.exported': 'Exported at',
        'csv.currency': 'Currency',
        'csv.recurrence': 'Recurrence',
        'csv.duration': 'Planned minutes',
        'csv.hourly': 'Hourly burn rate',
        'csv.perMeeting': 'Cost per meeting',
        'csv.monthly': 'Monthly',
        'csv.annual': 'Annual',
        'csv.perMinute': 'Per minute',
        'csv.perSecond': 'Per second',
        'csv.attendees': 'Attendees',
        'csv.peopleSection': 'Participants',
        'csv.agendaSection': 'Agenda',
        'csv.no': '#',
        'csv.role': 'Role',
        'csv.people': 'People',
        'csv.hourlyCol': 'Hourly',
        'csv.costPerMeeting': 'Cost per meeting',
        'csv.topic': 'Agenda topic',
        'csv.minutes': 'Minutes',
        'csv.presenter': 'Presenter',
        'csv.done': 'Done',
        'csv.yes': 'Yes',
        'csv.noVal': 'No',
        'csv.total': 'Total',
        'csv.timerElapsed': 'Timer elapsed (seconds)',
        'csv.timerCost': 'Timer elapsed cost',

        'res.kicker': '02 — Keep going',
        'res.title': 'Free to use. <em>Quiet extras</em> if you want more.',
        'res.sub': 'Everything below is a real, live Naengsu Studio item: the other free browser tools 01–06, two free Gumroad starters ($0+), the 2027 Budget & Subscription Audit guide and the 2027 Meeting & Decision OS guide at 50% off with LAUNCH50, two live books on Amazon, and the NaengsuStudio Etsy shop.',
        'res.freeTitle': 'Free tools & starters',
        'res.paidTitle': 'Guides · 50% off',
        'res.paidPill': '50% off',
        'res.booksTitle': 'Books & shop',
        'res.amazonHead': 'Live · 2',
        'res.amazonSub': 'Kindle eBook · Paperback',
        'res.etsyHead': 'Live · 7',
        'res.etsySub': 'printable PDF planners & digital packs',
        'res.etsyNote': 'Printable 2027 planners, digital sticker packs and wallpaper sets live in the same shop — one Share & Save link, no middlemen.',
        'res.viewAmazon': 'View on Amazon',
        'res.viewEtsy': 'View on Etsy',
        'res.viewEtsyShop': 'Visit the Etsy shop',

        'free1.badge': 'Hub · All in one',
        'free1.title': 'Naengsu Studio 2027 Hub',
        'free1.desc': 'Every free tool, guide, planner and store link on one calm page.',
        'free1.cta': 'Open the hub',
        'free2.badge': 'Free tool 01 · EN / 한',
        'free2.title': '2027 AI Prompt Builder & Weekly Checklist',
        'free2.desc': 'Build work prompts and print a one-page weekly focus sheet.',
        'free2.cta': 'Open the free tool',
        'free3.badge': 'Free tool 02 · EN / 한',
        'free3.title': '2027 Habit & Goal Tracker — A4 PDF',
        'free3.desc': 'Weekly, monthly and 12-week habit sheets with a live A4 preview and JSON / CSV export.',
        'free4.badge': 'Free tool 03 · EN / 한',
        'free4.title': '2027 Weekly Timeblock & Meeting 3-Line Summary',
        'free4.desc': 'Block the week 08:00–20:00 and wrap any meeting in three lines — one-page A4 PDF.',
        'free5.badge': 'Free tool 04 · EN / 한',
        'free5.title': 'Work Email & Polite Decline Generator',
        'free5.desc': 'Six work situations and four tones — a ready-to-send subject and body in 10 seconds, printed as a clean A4 letter.',
        'free6.badge': 'Free tool 05 · EN / 한',
        'free6.title': '90-Day Goal & OKR Roadmap',
        'free6.desc': 'A 90-day quarter, 3 objectives × 3 key results, a 12-week Gantt matrix and one-page A4 print.',
        'free7.badge': 'Free tool 06 · EN / 한',
        'free7.title': '2027 Subscription Audit & Savings Calculator',
        'free7.desc': 'List every subscription, see monthly and annual spend, savings and category share on one A4 page.',
        'free8.badge': 'Gumroad · $0+ · Free starter',
        'free8.title': '2027 Monday Reset & 3-Line Meeting Summary Pack',
        'free8.desc': 'A 12-page A4 printable: a 20-minute Monday reset, weekly timeblock, 3-line meeting summary and 5 AI prompts.',
        'free8.cta': 'Get the free pack',
        'free9.badge': 'Gumroad · $0+ · Free starter',
        'free9.title': '2027 90-Day OKR & Quarterly Review Pack',
        'free9.desc': 'A 10-page A4 printable: 90-day OKR setup, 12-week Gantt matrix, weekly check-in log and Day 90 retrospective.',
        'free9.cta': 'Get the free pack',

        'paid.auditFlag': 'New · 9th guide · 50% OFF',
        'paid.auditSub': '16-page A4 PDF + 3 CSV templates · English',
        'paid.auditDesc': 'The full 2027 Monthly Budget & Subscription Audit System: an annual dashboard, a monthly budget, fixed · variable · savings lines, a subscription audit with Keep · Downgrade · Cancel verdicts, a side-hustle income log and 3 CSV templates for Excel, Google Sheets or Notion.',
        'paid.auditCta': 'Get the Audit System',
        'paid.mosSub': '16-page A4 PDF + 3 CSV templates + 5 AI prompts · English',
        'paid.mosCta': 'Get the Meeting OS',
        'paid.mosDesc': 'A 16-page A4 meeting system: a 30-day meeting audit, meeting cost calculator, timeboxed agendas, a decision log, 3-line summaries and 3 CSV templates.',
        'paid.autoShort': 'applied automatically at checkout',

        'book.am1meta': '50 prompts for reports, proposals, strategy & meetings',
        'book.am2meta': '134 pages · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et4meta': '14 pages · A4 · PDF + 3 CSV templates',

        'band2.title': 'Everything above is free. The guides keep the lights on.',
        'band2.sub': 'One-time purchases, instant download — 50% off with LAUNCH50, applied automatically through these links.',
        'band2.cta': 'See all products on the hub →',

        'quiet.title': 'A quiet corner — more from Naengsu Studio',
        'quiet.hub': 'Free web tool hub · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy shop · naengsustudio.etsy.com',
        'quiet.amazon1': 'Amazon · Executive AI Prompt Bible',
        'quiet.amazon2': 'Amazon · 2027 Minimalist Daily & Weekly Planner',
        'quiet.gumroad': 'Gumroad · Monday Reset Pack (free, $0+)',

        'footer.tagline': 'Calm 2027 systems & practical AI workflows — made in South Korea. Free micro tools, Notion templates and calm planners from one shelf.',
        'footer.ai': '<strong>AI disclosure.</strong> Naengsu Studio tools, templates, articles and this page were drafted and edited with the help of an AI assistant (Pickle AI assistant), and directed and reviewed by the publisher.',
        'footer.privacy': 'Private by design: your meeting details stay in this browser’s local storage. No account, no server, no tracking.',
        'footer.made': 'Made with care — and a little AI.'
      },
      presets: {
        team: {
          name: 'Team weekly meeting',
          blurb: '6 people · 60 min · weekly · 4 agenda items',
          meetingTitle: 'Weekly Team Sync',
          headcount: 6,
          avgHourly: 52,
          roles: [
            { name: 'Product Manager', count: 1, hourly: 55 },
            { name: 'Engineer', count: 3, hourly: 58 },
            { name: 'Designer', count: 1, hourly: 48 },
            { name: 'QA Analyst', count: 1, hourly: 38 }
          ],
          durationMin: 60,
          recurrence: 'weekly',
          agenda: [
            { title: 'Last week’s numbers', minutes: 10, presenter: 'PM' },
            { title: 'Blockers & dependencies', minutes: 15, presenter: 'Engineer' },
            { title: 'Release check & next steps', minutes: 15, presenter: 'PM' },
            { title: 'Open questions & parking lot', minutes: 10, presenter: 'Facilitator' }
          ]
        },
        exec: {
          name: 'Executive strategy meeting',
          blurb: '4 leaders · 90 min · weekly · 4 agenda items',
          meetingTitle: 'Executive Strategy Session',
          headcount: 4,
          avgHourly: 88,
          roles: [
            { name: 'VP Operations', count: 1, hourly: 95 },
            { name: 'VP Finance', count: 1, hourly: 95 },
            { name: 'Director of Strategy', count: 1, hourly: 85 },
            { name: 'Chief of Staff', count: 1, hourly: 75 }
          ],
          durationMin: 90,
          recurrence: 'weekly',
          agenda: [
            { title: 'Q1 review: revenue vs plan', minutes: 20, presenter: 'VP Finance' },
            { title: 'Operations capacity & hiring', minutes: 20, presenter: 'VP Operations' },
            { title: '2027 strategic bets', minutes: 30, presenter: 'Director of Strategy' },
            { title: 'Decisions & owners', minutes: 15, presenter: 'Chief of Staff' }
          ]
        }
      }
    },

    /* ---------------------------------------------------------- KO */
    ko: {
      ui: {
        'meta.title': '2027 회의 비용·아젠다 타이머 — 무료 A4 PDF·CSV — 냉수 스튜디오',
        'meta.desc': '무료 회의 비용 계산기·타임박스 아젠다 타이머: 참석자 수 또는 역할별 시급(최대 10개)·예정 시간·반복 주기를 넣으면 1회 비용, 월 환산, 연 환산 비용이 실시간으로 계산되고, 라이브 타이머가 1초 단위로 비용을 올려 줍니다. 안건 최대 8개(제목·할당 분·진행자)와 초과 경고 배지, A4 한 장 인쇄/PDF, JSON·CSV 내보내기, 한국어·영어 실시간 전환. 회원가입 없음.',

        'band.text': '런칭 특가 — 냉수 스튜디오 가이드 50% 할인',
        'band.codePrefix': '코드',
        'band.auto': '자동 적용',

        'nav.build': '비용·타이머',
        'nav.resources': '더 보기',
        'nav.hub': '허브 ↗',
        'nav.langAria': '언어',

        'hero.eyebrow': '냉수 스튜디오 · 무료 마이크로 툴 07',
        'hero.title': '회의는 돈이 듭니다. <em>실시간으로 보세요.</em>',
        'hero.lede': '누가 참석하는지와 회의 시간을 입력하면 참석자 수 또는 역할별 시급으로 1회·월·연 환산 비용을 계산하고, 라이브 타이머가 1초 단위로 비용을 올려 줍니다. 안건을 최대 8개까지 시간과 함께 짜고, 진행하며 체크하세요. A4 한 장으로 인쇄하거나 JSON·CSV로 내보낼 수 있습니다. 모든 내용은 브라우저 안에만 저장됩니다.',
        'hero.pill1': '참석자 수 또는 역할별 시급(최대 10개)',
        'hero.pill2': '1초 단위 실시간 비용 타이머',
        'hero.pill3': '타임박스 아젠다(최대 8개)',
        'hero.pill4': 'EN / 한 토글 · $ / ₩ 자동 전환',
        'hero.pill5': 'A4 인쇄 · JSON · CSV',
        'hero.cta1': '타이머 시작하기',

        'ed.kicker': '01 — 비용·타이머',
        'ed.title': '한 시간의 값을 매기고, <em>아젠다에 시간을 정하세요.</em>',
        'ed.sub': '2027년을 위한 차분한 한 장 회의 비용 시트입니다. 예시를 불러오거나 참석자·예정 시간·반복 여부를 직접 입력하세요. 라이브 타이머가 흐른 시간을 돈으로 바꾸고, 아젠다 빌더는 예정 시간을 넘으면 경고합니다. 오른쪽 시트는 A4 한 장으로 인쇄됩니다.',

        'step.profile': '1 · 회의 정보',
        'f.titleLabel': '회의 이름',
        'f.optional': '선택',
        'f.titlePh': '예: 주간 팀 회의',
        'f.facilitatorLabel': '진행자',
        'f.preparedPh': '예: 은성훈',
        'f.currencyNote': '통화는 언어에 따라 자동 전환됩니다 — EN은 $, 한은 ₩ (약 ₩1,400 = $1 기준).',

        'step.presets': '2 · 예시 프리셋',
        'ed.presetHint': '한 번 누르면 예시 회의가 채워집니다 — 이후 자유롭게 고치세요.',

        'step.setup': '3 · 참석자 & 시간',
        'ed.modeHeadcount': '참석자 수로',
        'ed.modeRole': '역할별로',
        'ed.headcountLabel': '참석자 수',
        'ed.avgRateLabel': '평균 시급',
        'ed.rolesLabel': '역할별 시급',
        'ed.addRole': '+ 역할 추가',
        'ed.roleHint': '최대 10개 역할. 시급은 총 인건비 기준 시간당 비용입니다(연봉 ÷ 근로시간 + 간접비).',
        'ed.roleNameLabel': '역할',
        'ed.roleCountLabel': '명',
        'ed.roleRateLabel': '시급',
        'ed.roleNamePh': '역할 이름',
        'role.delAria': '역할 {n} 삭제',
        'role.delTitle': '삭제',
        'ed.durationLabel': '예정 시간(분)',
        'ed.recurrenceLabel': '반복',
        'ed.recurrenceHint': '매주 = 월 ×4.33 · 연 ×52. 격주 = 연 ×26. 1회는 한 번의 회의로 계산합니다.',
        'ed.burnText': '시간당 비용: <strong>{h}</strong> / 시간 · <strong>{m}</strong> / 분 · <strong>{s}</strong> / 초 · <strong>{n}</strong>명',

        'step.agenda': '4 · 타임박스 아젠다',
        'ed.addAgenda': '+ 안건 추가',
        'ed.agendaHint': '최대 8개. 안건이 끝나면 체크하세요 — 체크되지 않은 첫 안건이 현재 안건이 됩니다.',
        'ed.agendaTitlePh': '안건 제목',
        'ed.agendaMinLabel': '분',
        'ed.agendaPresenterLabel': '진행자',
        'ed.agendaPresenterPh': '진행자',
        'agenda.doneAria': '안건 {n} 완료로 표시',
        'agenda.delAria': '안건 {n} 삭제',
        'agenda.delTitle': '삭제',
        'ed.agendaTotal': '아젠다 합계 {a}분 / 예정 {p}분',
        'ed.agendaBuffer': '✓ {b}분 여유',
        'ed.agendaOver': '⚠ {o}분 초과',
        'ed.reset': '초기화',
        'ed.saved': '자동 저장됨',
        'ed.savedAt': '저장됨 · {time}',
        'ed.resetAsk': '회의 내용을 모두 지우고 빈 시트로 시작할까요?',
        'ed.resetToast': '초기화했습니다.',

        'prev.kicker': '실시간 미리보기',
        'prev.meta': '참석 {n}명 · 1회 {m} · 연 {y}',
        'prev.exportJson': 'JSON 내보내기',
        'prev.exportCsv': 'CSV 내보내기',
        'prev.print': '🖨️ 인쇄 / PDF로 저장',

        'timer.kicker': '라이브 타이머',
        'timer.start': '▶ 시작',
        'timer.pause': '⏸ 일시정지',
        'timer.reset': '↺ 리셋',
        'timer.statusReady': '준비',
        'timer.statusRunning': '진행 중',
        'timer.statusPaused': '일시정지',
        'timer.statusOver': '시간 초과',
        'timer.elapsedLabel': '경과 비용',
        'timer.ofBudget': '{b} 예산 중 · {p}%',
        'timer.perMin': '1분당',
        'timer.perSec': '1초당',
        'timer.timebox': '예정 시간',
        'timer.overChip': '{t} 초과',
        'timer.meta': '{title} · 참석 {n}명 · 시간당 {h}',
        'timer.nowLabel': '현재',
        'timer.nowNone': '아직 안건이 없습니다 — 아래에서 추가하세요.',
        'timer.nowAllDone': '모든 안건을 체크했습니다.',
        'timer.nowRemaining': '이 안건 {t} 남음',
        'timer.nowOver': '이 안건 +{t} 초과',
        'timer.nowStarts': '{t} 후 시작',

        'rec.weekly': '매주',
        'rec.biweekly': '격주',
        'rec.monthly': '매월',
        'rec.once': '1회',
        'recMult.weekly': '· 월 ×4.33 · 연 ×52',
        'recMult.biweekly': '· 월 ×2.17 · 연 ×26',
        'recMult.monthly': '· 연 ×12',
        'recMult.once': '· 한 번만',

        'stats.title': '한눈에 보기',
        'stats.perMeeting': '1회 비용',
        'stats.monthly': '월 환산',
        'stats.annual': '연 환산',
        'stats.note': '1회 비용과 선택한 반복 주기에 따른 월·연 환산 비용입니다. 이 브라우저에만 저장됩니다.',

        'how.title': '사용 방법',
        'how.step1': '프리셋을 불러오거나 회의 이름을 적고, 참석자 수 또는 역할별 시급과 예정 시간을 입력합니다.',
        'how.step2': '반복 주기를 고릅니다. 시트가 실시간으로 갱신됩니다: 1회 비용, 월·연 환산, 1분당·1초당 비용.',
        'how.step3': '시작을 누르면 타이머가 실제 비용을 1초 단위로 셉니다. 언제든 일시정지·리셋할 수 있고, 아젠다의 현재 항목은 체크하지 않은 첫 안건을 따라갑니다.',
        'how.step4': '안건을 최대 8개까지 추가하세요 — 예정 시간을 넘으면 초과 배지가 나타납니다. A4 한 장 인쇄 또는 JSON·CSV 내보내기.',
        'how.tip': '인쇄 팁: 브라우저 인쇄 창에서 ‘머리글 및 바닥글’을 끄면 가장 깔끔합니다. 입력한 내용은 이 브라우저에만 저장됩니다.',

        'done.title': '타임박스 완료. 이제 한 시간을 지켜 보세요.',
        'done.sub': '무료 Monday Reset & 3줄 회의 요약 팩은 이 타이머와 잘 어울립니다 — 20분 월요일 리셋, 주간 타임블록, 3줄 회의 정리. 예산 시스템 전체본인 유료 9호 가이드는 LAUNCH50로 $3.50입니다.',
        'done.cta1': '감사 시스템 · $3.50 →',
        'done.cta2': '무료 Monday Reset 팩 →',

        'sheet.kicker': '2027 회의 비용·아젠다 시트',
        'sheet.tool': 'TOOL 07 · NAENGSU STUDIO',
        'sheet.tagLang': '한국어 · ₩',
        'sheet.meeting': '회의',
        'sheet.meetingPh': '회의 이름 (선택)',
        'sheet.facilitator': '진행자',
        'sheet.facilitatorPh': '진행자 (선택)',
        'sheet.date': '날짜',
        'sheet.kpiMeeting': '1회 비용',
        'sheet.kpiMonthly': '월 환산',
        'sheet.kpiAnnual': '연 환산',
        'sheet.kpiPerMin': '1분당',
        'sheet.subline': '참석 {n}명 · 시간당 {h} · 초당 {s} · {rec} {mult}',
        'sheet.peopleTitle': '참석자 & 비용',
        'sheet.peopleNote': '{n}명 · 시간당 {h}',
        'sheet.colNo': '#',
        'sheet.colRole': '역할',
        'sheet.colPeople': '명',
        'sheet.colHourly': '시급',
        'sheet.colCost': '1회 비용',
        'sheet.totalPeople': '합계 · {n}명',
        'sheet.avgRole': '평균 참석자',
        'sheet.noRoles': '아직 역할이 없습니다 — 왼쪽에서 추가하거나 참석자 수 모드로 바꾸세요.',
        'sheet.agendaTitle': '타임박스 아젠다',
        'sheet.agendaNote': '{p}분 중 {a}분',
        'sheet.agendaTotal': '아젠다 합계 · {p}분 중 {a}분',
        'sheet.agendaBuffer': '✓ {b}분 여유',
        'sheet.agendaOver': '⚠ {o}분 초과',
        'sheet.agendaEmpty': '아직 안건이 없습니다.',
        'sheet.colTopic': '안건',
        'sheet.colMin': '분',
        'sheet.colPresenter': '진행자',
        'sheet.colDone': '완료',
        'sheet.nowTag': '현재',
        'sheet.timerTitle': '라이브 타이머',
        'sheet.timerBudget': '{b} 예산 중 · {p}%',
        'sheet.timerNotStarted': '타이머 시작 전',
        'sheet.foot': '무료 회의 비용·아젠다 타이머 · 참고용 추정치',
        'sheet.tableHint': '표를 옆으로 밀어 보세요 →',

        'toast.preset': '{name} 예시를 불러왔습니다.',
        'toast.exportJson': 'JSON 파일을 내보냈습니다.',
        'toast.exportCsv': 'CSV 파일을 내보냈습니다.',
        'toast.deletedRole': '역할을 삭제했습니다.',
        'toast.deletedAgenda': '안건을 삭제했습니다.',

        'csv.title': '2027 회의 비용·아젠다',
        'csv.meeting': '회의',
        'csv.facilitator': '진행자',
        'csv.exported': '내보낸 시각',
        'csv.currency': '통화',
        'csv.recurrence': '반복',
        'csv.duration': '예정 시간(분)',
        'csv.hourly': '시간당 비용',
        'csv.perMeeting': '1회 비용',
        'csv.monthly': '월 환산',
        'csv.annual': '연 환산',
        'csv.perMinute': '1분당',
        'csv.perSecond': '1초당',
        'csv.attendees': '참석자 수',
        'csv.peopleSection': '참석자',
        'csv.agendaSection': '아젠다',
        'csv.no': '번호',
        'csv.role': '역할',
        'csv.people': '명',
        'csv.hourlyCol': '시급',
        'csv.costPerMeeting': '1회 비용',
        'csv.topic': '안건',
        'csv.minutes': '분',
        'csv.presenter': '진행자',
        'csv.done': '완료',
        'csv.yes': '예',
        'csv.noVal': '아니오',
        'csv.total': '합계',
        'csv.timerElapsed': '타이머 경과(초)',
        'csv.timerCost': '타이머 경과 비용',

        'res.kicker': '02 — 계속 보기',
        'res.title': '무료로 쓰고, <em>조용한 업그레이드</em>로 이어가세요.',
        'res.sub': '아래는 모두 실제로 운영 중인 냉수 스튜디오 자료입니다: 다른 무료 브라우저 툴 01~06호, 검로드 무료 스타터 2종($0+), LAUNCH50이 적용된 2027 예산·구독 감사 가이드와 2027 회의·의사결정 OS, 아마존에서 판매 중인 책 2종, 그리고 냉수스튜디오 Etsy 숍입니다.',
        'res.freeTitle': '무료 툴 & 스타터',
        'res.paidTitle': '가이드 · 50% 할인',
        'res.paidPill': '50% 할인',
        'res.booksTitle': '책 & 숍',
        'res.amazonHead': '판매 중 · 2',
        'res.amazonSub': 'Kindle 전자책 · 종이책',
        'res.etsyHead': '판매 중 · 7',
        'res.etsySub': '인쇄용 PDF 플래너 & 디지털 팩',
        'res.etsyNote': '인쇄용 2027 플래너, 디지털 스티커 팩, 배경 세트가 같은 숍에 있습니다 — Share & Save 링크 하나로 바로 들어갑니다.',
        'res.viewAmazon': '아마존에서 보기',
        'res.viewEtsy': 'Etsy에서 보기',
        'res.viewEtsyShop': 'Etsy 숍 방문',

        'free1.badge': '허브 · 모두 한곳에',
        'free1.title': '냉수 스튜디오 2027 허브',
        'free1.desc': '모든 무료 툴, 가이드, 플래너, 스토어 링크를 한 장에.',
        'free1.cta': '허브 열기',
        'free2.badge': '무료 툴 01 · EN / 한',
        'free2.title': '2027 AI 프롬프트 빌더 & 주간 체크리스트',
        'free2.desc': '업무 프롬프트를 만들고 한 장 주간 집중 시트를 인쇄합니다.',
        'free2.cta': '무료 툴 열기',
        'free3.badge': '무료 툴 02 · EN / 한',
        'free3.title': '2027 습관·목표 트래커 — A4 PDF',
        'free3.desc': '주간·월간·12주 습관 시트와 실시간 A4 미리보기, JSON / CSV 내보내기.',
        'free4.badge': '무료 툴 03 · EN / 한',
        'free4.title': '2027 주간 타임블록 & 회의 3줄 요약',
        'free4.desc': '08:00–20:00 주간을 블록으로 나누고 회의를 세 줄로 정리 — A4 한 장.',
        'free5.badge': '무료 툴 04 · EN / 한',
        'free5.title': '업무 메일·정중한 거절문 생성기',
        'free5.desc': '업무 상황 6가지와 톤 4가지 — 10초 만에 보낼 수 있는 제목·본문, 깔끔한 A4 편지.',
        'free6.badge': '무료 툴 05 · EN / 한',
        'free6.title': '90일 목표·OKR 로드맵',
        'free6.desc': '90일 분기, 목표 3개 × 핵심 결과 3개, 12주 간트 매트릭스, A4 한 장 인쇄.',
        'free7.badge': '무료 툴 06 · EN / 한',
        'free7.title': '2027 구독 감사·절약액 계산기',
        'free7.desc': '구독을 모두 적고 월·연 지출, 절약액, 카테고리 비중을 A4 한 장으로 확인하세요.',
        'free8.badge': '검로드 · $0+ · 무료 스타터',
        'free8.title': '2027 Monday Reset & 3줄 회의 요약 팩',
        'free8.desc': '12쪽 A4 인쇄물: 20분 월요일 리셋, 주간 타임블록, 3줄 회의 요약, AI 프롬프트 5개.',
        'free8.cta': '무료 팩 받기',
        'free9.badge': '검로드 · $0+ · 무료 스타터',
        'free9.title': '2027 90일 OKR & 분기 리뷰 팩',
        'free9.desc': '10쪽 A4 인쇄물: 90일 OKR 세팅, 12주 간트 매트릭스, 주간 체크인 로그, Day 90 회고.',
        'free9.cta': '무료 팩 받기',

        'paid.auditFlag': '신규 · 9번째 가이드 · 50% OFF',
        'paid.auditSub': '16쪽 A4 PDF + CSV 템플릿 3종 · 영어',
        'paid.auditDesc': '2027 월간 예산·구독 감사 시스템 전체본: 연간 대시보드, 월간 예산, 고정·변동·저축 항목, 유지·다운그레이드·해지 판정이 있는 구독 감사표, 부업 수입 기록, 그리고 Excel·Google Sheets·Notion용 CSV 템플릿 3종.',
        'paid.auditCta': '감사 시스템 받기',
        'paid.mosSub': '16쪽 A4 PDF + CSV 템플릿 3종 + AI 프롬프트 5종 · 영문',
        'paid.mosCta': '회의 OS 받기',
        'paid.mosDesc': '16쪽 A4 회의 시스템: 30일 미팅 감사, 회의 비용 계산기, 타임박스 안건, 결정 로그, 3줄 요약, CSV 템플릿 3종.',
        'paid.autoShort': '결제 시 자동 적용',

        'book.am1meta': '보고서·제안서·전략·회의를 위한 프롬프트 50선',
        'book.am2meta': '134쪽 · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et4meta': '14쪽 · A4 · PDF + CSV 템플릿 3종',

        'band2.title': '위의 것은 모두 무료입니다. 가이드가 불을 밝혀 둡니다.',
        'band2.sub': '1회 구매, 즉시 다운로드 — LAUNCH50으로 50% 할인, 아래 링크에서 자동 적용됩니다.',
        'band2.cta': '허브에서 전체 상품 보기 →',

        'quiet.title': '조용한 모퉁이 — 냉수 스튜디오의 다른 것들',
        'quiet.hub': '무료 웹툴 허브 · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy 숍 · naengsustudio.etsy.com',
        'quiet.amazon1': '아마존 · Executive AI Prompt Bible',
        'quiet.amazon2': '아마존 · 2027 미니멀리스트 데일리 & 위클리 플래너',
        'quiet.gumroad': '검로드 · Monday Reset 팩 (무료, $0+)',

        'footer.tagline': '차분한 2027 시스템 & 실용 AI 워크플로 — 한국에서 만듭니다. 무료 마이크로 툴, 노션 템플릿, 차분한 플래너를 한 선반에.',
        'footer.ai': '<strong>AI 활용 고지.</strong> 냉수 스튜디오의 툴, 템플릿, 글, 그리고 이 페이지는 AI 비서(Pickle AI assistant)의 도움으로 초안과 편집을 거쳤으며, 발행자가 지시하고 검토했습니다.',
        'footer.privacy': '프라이버시 중심 설계: 회의 정보는 이 브라우저의 로컬 저장소에만 남습니다. 계정도, 서버도, 추적도 없습니다.',
        'footer.made': '정성껏 — 그리고 조금의 AI와 함께 만들었습니다.'
      },
      presets: {
        team: {
          name: '팀 주간 회의',
          blurb: '6명 · 60분 · 매주 · 안건 4개',
          meetingTitle: '주간 팀 회의',
          headcount: 6,
          avgHourly: 50000,
          roles: [
            { name: '팀장', count: 1, hourly: 60000 },
            { name: '개발자', count: 3, hourly: 52000 },
            { name: '디자이너', count: 1, hourly: 45000 },
            { name: 'QA 담당', count: 1, hourly: 36000 }
          ],
          durationMin: 60,
          recurrence: 'weekly',
          agenda: [
            { title: '지난주 지표 점검', minutes: 10, presenter: '팀장' },
            { title: '블로커·의존성 공유', minutes: 15, presenter: '개발자' },
            { title: '릴리스 점검·다음 단계', minutes: 15, presenter: '팀장' },
            { title: '열린 질문·주차장', minutes: 10, presenter: '진행자' }
          ]
        },
        exec: {
          name: '임원 전략 회의',
          blurb: '임원 4명 · 90분 · 매주 · 안건 4개',
          meetingTitle: '임원 전략 회의',
          headcount: 4,
          avgHourly: 100000,
          roles: [
            { name: '본부장', count: 1, hourly: 130000 },
            { name: '재무팀장', count: 1, hourly: 105000 },
            { name: '전략팀장', count: 1, hourly: 95000 },
            { name: '비서실장', count: 1, hourly: 70000 }
          ],
          durationMin: 90,
          recurrence: 'weekly',
          agenda: [
            { title: '1분기 실적 리뷰', minutes: 20, presenter: '재무팀장' },
            { title: '운영 역량·채용 계획', minutes: 20, presenter: '본부장' },
            { title: '2027 전략 과제', minutes: 30, presenter: '전략팀장' },
            { title: '의사결정·담당 정리', minutes: 15, presenter: '비서실장' }
          ]
        }
      }
    }
  };

  /* ============================================================
   *  State
   * ============================================================ */
  var state = null;
  var timer = { running: false, elapsedMs: 0, startedAt: 0, tickId: null, lastSaveBucket: 0 };
  var saveTimer = null;
  var toastTimer = null;

  function blankRole() { return { id: makeId(), name: '', count: 1, hourly: 0 }; }
  function blankAgenda() { return { id: makeId(), title: '', minutes: 10, presenter: '', done: false }; }

  function blankState(lang) {
    return {
      lang: lang, currency: currencyOf(lang), meetingTitle: '', facilitator: '',
      mode: 'role', headcount: 6, avgHourly: currencyOf(lang) === 'krw' ? 50000 : 50,
      roles: [], durationMin: 60, recurrence: 'weekly', agenda: [],
      samplePreset: null, timerElapsedMs: 0
    };
  }

  function detectLang() {
    try {
      var q = (location.search.match(/[?&]lang=(ko|en)\b/i) || [])[1];
      if (q) return q.toLowerCase();
    } catch (e) { /* ignore */ }
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return nav.indexOf('ko') === 0 ? 'ko' : 'en';
  }

  function sanitizeRole(o) {
    if (!o || typeof o !== 'object') return null;
    var hourly = Number(o.hourly); if (!isFinite(hourly) || hourly < 0) hourly = 0;
    var count = Math.round(Number(o.count)); if (!isFinite(count) || count < 0) count = 1;
    return {
      id: (typeof o.id === 'string' && o.id) ? o.id.slice(0, 24) : makeId(),
      name: typeof o.name === 'string' ? o.name.slice(0, ROLE_NAME_MAX) : '',
      count: clamp(count, 0, 99),
      hourly: clamp(hourly, 0, 1000000000)
    };
  }
  function sanitizeAgenda(o) {
    if (!o || typeof o !== 'object') return null;
    var mins = Math.round(Number(o.minutes)); if (!isFinite(mins) || mins < 0) mins = 0;
    return {
      id: (typeof o.id === 'string' && o.id) ? o.id.slice(0, 24) : makeId(),
      title: typeof o.title === 'string' ? o.title.slice(0, 60) : '',
      minutes: clamp(mins, 0, 1440),
      presenter: typeof o.presenter === 'string' ? o.presenter.slice(0, PRESENTER_MAX) : '',
      done: !!o.done
    };
  }

  function presetData(id, lang) {
    var p = DICT[lang].presets[id];
    if (!p) return null;
    return {
      name: p.name, blurb: p.blurb,
      meetingTitle: p.meetingTitle,
      headcount: p.headcount, avgHourly: p.avgHourly,
      roles: p.roles.map(function (r) { return { id: makeId(), name: r.name, count: r.count, hourly: r.hourly }; }),
      durationMin: p.durationMin, recurrence: p.recurrence,
      agenda: p.agenda.map(function (a) { return { id: makeId(), title: a.title, minutes: a.minutes, presenter: a.presenter, done: false }; })
    };
  }

  function loadState() {
    var lang = detectLang();
    var s = blankState(lang);
    var raw = null;
    try { raw = localStorage.getItem(LS_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          if (o.lang === 'ko' || o.lang === 'en') s.lang = o.lang;
          s.currency = currencyOf(s.lang);
          if (typeof o.meetingTitle === 'string') s.meetingTitle = o.meetingTitle.slice(0, TITLE_MAX);
          if (typeof o.facilitator === 'string') s.facilitator = o.facilitator.slice(0, FACIL_MAX);
          if (o.mode === 'headcount' || o.mode === 'role') s.mode = o.mode;
          var hc = Math.round(Number(o.headcount)); if (isFinite(hc)) s.headcount = clamp(hc, 0, 99);
          var ah = Number(o.avgHourly); if (isFinite(ah) && ah >= 0) s.avgHourly = clamp(ah, 0, 1000000000);
          var dm = Math.round(Number(o.durationMin)); if (isFinite(dm) && dm > 0) s.durationMin = clamp(dm, 1, 1440);
          if (RECURRENCES.indexOf(o.recurrence) >= 0) s.recurrence = o.recurrence;
          if (PRESETS.indexOf(o.samplePreset) >= 0) s.samplePreset = o.samplePreset;
          if (Array.isArray(o.roles)) {
            var rs = [];
            for (var i = 0; i < Math.min(o.roles.length, MAX_ROLES); i++) {
              var r = sanitizeRole(o.roles[i]); if (r) rs.push(r);
            }
            s.roles = rs;
          }
          if (Array.isArray(o.agenda)) {
            var ag = [];
            for (var j = 0; j < Math.min(o.agenda.length, MAX_AGENDA); j++) {
              var a = sanitizeAgenda(o.agenda[j]); if (a) ag.push(a);
            }
            s.agenda = ag;
          }
          var te = Number(o.timerElapsedMs); if (isFinite(te) && te > 0) s.timerElapsedMs = clamp(te, 0, 864000000);
          var storedCur = (o.currency === 'krw' || o.currency === 'usd') ? o.currency : s.currency;
          if (storedCur !== s.currency) {
            s.avgHourly = convertAmount(s.avgHourly, storedCur, s.currency);
            s.roles.forEach(function (x) { x.hourly = convertAmount(x.hourly, storedCur, s.currency); });
          }
          s.currency = currencyOf(s.lang);
          return s;
        }
      } catch (e) { /* fall through to the first-visit example */ }
    }
    // First visit: pre-fill the Team weekly example in the detected language.
    var pd = presetData('team', s.lang);
    if (pd) {
      s.meetingTitle = pd.meetingTitle; s.mode = 'role';
      s.headcount = pd.headcount; s.avgHourly = pd.avgHourly;
      s.roles = pd.roles; s.durationMin = pd.durationMin; s.recurrence = pd.recurrence;
      s.agenda = pd.agenda; s.samplePreset = 'team';
    }
    return s;
  }

  function saveState() {
    try {
      var copy = {
        lang: state.lang, currency: state.currency,
        meetingTitle: state.meetingTitle, facilitator: state.facilitator,
        mode: state.mode, headcount: state.headcount, avgHourly: state.avgHourly,
        roles: state.roles, durationMin: state.durationMin, recurrence: state.recurrence,
        agenda: state.agenda, samplePreset: state.samplePreset,
        timerElapsedMs: state.timerElapsedMs
      };
      localStorage.setItem(LS_KEY, JSON.stringify(copy));
    } catch (e) { /* storage may be blocked */ }
    markSaved();
  }
  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = null; saveState(); }, 250);
  }
  function markSaved() {
    var now = new Date();
    var hh = pad2(now.getHours()), mm = pad2(now.getMinutes());
    var ui = DICT[state.lang].ui;
    var el = $('#saveText');
    if (el) el.textContent = fill(ui['ed.savedAt'], { time: hh + ':' + mm });
  }

  /* ============================================================
   *  Derived numbers
   * ============================================================ */
  function attendeeCount() {
    if (state.mode === 'role') {
      var n = 0;
      state.roles.forEach(function (r) { n += Math.max(0, num(r.count)); });
      return n;
    }
    return Math.max(0, num(state.headcount));
  }
  function hourlyTotal() {
    if (state.mode === 'role') {
      var h = 0;
      state.roles.forEach(function (r) { h += Math.max(0, num(r.hourly)) * Math.max(0, num(r.count)); });
      return h;
    }
    return Math.max(0, num(state.headcount)) * Math.max(0, num(state.avgHourly));
  }
  function recurrenceFactors(rec) {
    if (rec === 'weekly') return { monthly: 52 / 12, annual: 52 };
    if (rec === 'biweekly') return { monthly: 26 / 12, annual: 26 };
    if (rec === 'monthly') return { monthly: 1, annual: 12 };
    return { monthly: 1, annual: 1 };
  }
  function currentAgendaIndex() {
    for (var i = 0; i < state.agenda.length; i++) {
      if (!state.agenda[i].done) return i;
    }
    return -1;
  }
  function calcTotals() {
    var hourly = hourlyTotal();
    var perMin = hourly / 60;
    var perSec = hourly / 3600;
    var planned = clamp(Math.round(num(state.durationMin)), 1, 1440);
    var perMeeting = perMin * planned;
    var f = recurrenceFactors(state.recurrence);
    var monthly = perMeeting * f.monthly;
    var annual = perMeeting * f.annual;
    var people = attendeeCount();
    var agendaTotal = 0;
    state.agenda.forEach(function (a) { agendaTotal += Math.max(0, num(a.minutes)); });
    var diff = planned - agendaTotal;
    var elapsedMs = timer.elapsedMs || 0;
    var elapsedSec = elapsedMs / 1000;
    var elapsedCost = perSec * elapsedSec;
    var pct = perMeeting > 0 ? (elapsedCost / perMeeting * 100) : 0;
    var over = elapsedSec > planned * 60 + 0.5;
    var curIdx = currentAgendaIndex();
    var curStart = 0, curEnd = 0;
    if (curIdx >= 0) {
      for (var i = 0; i < curIdx; i++) curStart += Math.max(0, num(state.agenda[i].minutes)) * 60;
      curEnd = curStart + Math.max(0, num(state.agenda[curIdx].minutes)) * 60;
    }
    return {
      hourly: hourly, perMin: perMin, perSec: perSec, planned: planned,
      perMeeting: perMeeting, monthly: monthly, annual: annual, people: people,
      agendaTotal: agendaTotal, buffer: diff > 0 ? diff : 0, overMin: diff < 0 ? -diff : 0,
      elapsedMs: elapsedMs, elapsedSec: elapsedSec, elapsedCost: elapsedCost, pct: pct, over: over,
      curIdx: curIdx, curStart: curStart, curEnd: curEnd
    };
  }
  function findRole(id) {
    for (var i = 0; i < state.roles.length; i++) { if (state.roles[i].id === id) return state.roles[i]; }
    return null;
  }
  function findAgenda(id) {
    for (var i = 0; i < state.agenda.length; i++) { if (state.agenda[i].id === id) return state.agenda[i]; }
    return null;
  }

  /* ============================================================
   *  i18n application (static page text)
   * ============================================================ */
  function applyLang() {
    var lang = state.lang;
    var ui = DICT[lang].ui;
    document.documentElement.lang = lang;
    document.title = ui['meta.title'];
    var md = $('#metaDesc');
    if (md) md.setAttribute('content', ui['meta.desc']);

    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (ui[k] != null) el.textContent = ui[k];
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (ui[k] != null) el.innerHTML = ui[k];
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (ui[k] != null) el.setAttribute('placeholder', ui[k]);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (ui[k] != null) el.setAttribute('aria-label', ui[k]);
    });
    $$('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    $$('[data-sym]').forEach(function (el) { el.textContent = '(' + symOf(state.currency) + ')'; });
    $$('[data-preset]').forEach(function (b) {
      var p = b.getAttribute('data-preset');
      var pd = DICT[lang].presets[p];
      if (!pd) return;
      var n = b.querySelector('.p-name'); if (n) n.textContent = pd.name;
      var bl = b.querySelector('.p-blurb'); if (bl) bl.textContent = pd.blurb;
      b.setAttribute('aria-label', pd.name + ' — ' + pd.blurb);
    });
    var st = $('#saveText');
    if (st) st.textContent = ui['ed.saved'];
  }

  /* ============================================================
   *  Controls (dynamic role and agenda rows)
   * ============================================================ */
  function recurrenceOptions(selected) {
    var ui = DICT[state.lang].ui;
    return RECURRENCES.map(function (r) {
      return '<option value="' + r + '"' + (r === selected ? ' selected' : '') + '>' + esc(ui['rec.' + r]) + '</option>';
    }).join('');
  }
  function syncRecurrenceSelect() {
    var sel = $('#recurrenceSelect');
    if (!sel) return;
    sel.innerHTML = recurrenceOptions(state.recurrence);
    sel.value = state.recurrence;
  }
  function roleRowHtml(r, i) {
    var ui = DICT[state.lang].ui;
    var n = i + 1;
    var sym = symOf(state.currency);
    var step = state.currency === 'usd' ? '0.01' : '100';
    var h = '';
    h += '<div class="role-row" data-id="' + esc(r.id) + '">';
    h += '<label class="fld"><span class="field-label">' + esc(ui['ed.roleNameLabel']) + '</span>'
      + '<input class="text-input" type="text" maxlength="' + ROLE_NAME_MAX + '" autocomplete="off" data-f="name" placeholder="' + esc(ui['ed.roleNamePh']) + '" value="' + esc(r.name) + '"></label>';
    h += '<label class="fld"><span class="field-label">' + esc(ui['ed.roleCountLabel']) + '</span>'
      + '<input class="text-input" type="number" min="0" max="99" step="1" inputmode="numeric" data-f="count" value="' + esc(r.count) + '"></label>';
    h += '<label class="fld"><span class="field-label">' + esc(ui['ed.roleRateLabel']) + ' (' + esc(sym) + ')</span>'
      + '<input class="text-input" type="number" min="0" step="' + step + '" inputmode="decimal" data-f="hourly" value="' + esc(r.hourly) + '"></label>';
    h += '<button class="icon-btn" type="button" data-act="del" aria-label="' + esc(fill(ui['role.delAria'], { n: n })) + '" title="' + esc(ui['role.delTitle']) + '">×</button>';
    h += '</div>';
    return h;
  }
  function agendaCardHtml(a, i, curIdx) {
    var ui = DICT[state.lang].ui;
    var n = i + 1;
    var isCur = (i === curIdx);
    var cls = 'agenda-card' + (isCur ? ' is-current' : '') + (a.done ? ' is-done' : '');
    var h = '';
    h += '<div class="' + cls + '" data-id="' + esc(a.id) + '">';
    h += '<div class="agenda-line1">'
      + '<input type="checkbox" class="chk-input" data-f="done"' + (a.done ? ' checked' : '') + ' aria-label="' + esc(fill(ui['agenda.doneAria'], { n: n })) + '">'
      + '<input class="text-input" type="text" maxlength="60" autocomplete="off" data-f="title" placeholder="' + esc(ui['ed.agendaTitlePh']) + '" value="' + esc(a.title) + '">'
      + (isCur ? '<span class="now-tag">' + esc(ui['sheet.nowTag']) + '</span>' : '')
      + '<button class="icon-btn" type="button" data-act="del" aria-label="' + esc(fill(ui['agenda.delAria'], { n: n })) + '" title="' + esc(ui['agenda.delTitle']) + '">×</button>'
      + '</div>';
    h += '<div class="agenda-line2">'
      + '<label class="fld"><span class="field-label">' + esc(ui['ed.agendaMinLabel']) + '</span>'
      + '<input class="text-input" type="number" min="0" max="240" step="5" inputmode="numeric" data-f="minutes" value="' + esc(a.minutes) + '"></label>'
      + '<label class="fld"><span class="field-label">' + esc(ui['ed.agendaPresenterLabel']) + '</span>'
      + '<input class="text-input" type="text" maxlength="' + PRESENTER_MAX + '" autocomplete="off" data-f="presenter" placeholder="' + esc(ui['ed.agendaPresenterPh']) + '" value="' + esc(a.presenter) + '"></label>'
      + '</div>';
    h += '</div>';
    return h;
  }

  function syncCounts() {
    var rc = $('#roleCount'); if (rc) rc.textContent = state.roles.length + ' / ' + MAX_ROLES;
    var ac = $('#agendaCount'); if (ac) ac.textContent = state.agenda.length + ' / ' + MAX_AGENDA;
    var ar = $('#addRoleBtn'); if (ar) ar.disabled = state.roles.length >= MAX_ROLES;
    var aa = $('#addAgendaBtn'); if (aa) aa.disabled = state.agenda.length >= MAX_AGENDA;
  }
  function syncPresetButtons() {
    $$('[data-preset]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-preset') === state.samplePreset ? 'true' : 'false');
    });
  }
  function syncModeButtons() {
    $$('[data-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-mode') === state.mode ? 'true' : 'false');
    });
    var hf = $('#headcountFields'); if (hf) hf.hidden = state.mode !== 'headcount';
    var rf = $('#roleFields'); if (rf) rf.hidden = state.mode !== 'role';
  }
  function rebuildControls() {
    var curIdx = currentAgendaIndex();
    var rl = $('#roleList');
    if (rl) {
      var rh = '';
      state.roles.forEach(function (r, i) { rh += roleRowHtml(r, i); });
      rl.innerHTML = rh;
    }
    var al = $('#agendaList');
    if (al) {
      var ah = '';
      state.agenda.forEach(function (a, i) { ah += agendaCardHtml(a, i, curIdx); });
      al.innerHTML = ah;
    }
    syncCounts();
    syncPresetButtons();
    syncModeButtons();
    syncRecurrenceSelect();
    updateBurn();
    updateAgendaSummary();
  }
  function updateBurn() {
    var el = $('#burnLine');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    el.innerHTML = fill(ui['ed.burnText'], {
      h: esc(fmtMoney(t.hourly)), m: esc(fmtMoney(t.perMin)), s: esc(fmtMoney(t.perSec)), n: t.people
    });
  }
  function updateAgendaSummary() {
    var el = $('#agendaSummary');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var h = '<span>' + esc(fill(ui['ed.agendaTotal'], { a: t.agendaTotal, p: t.planned })) + '</span>';
    if (t.agendaTotal > t.planned) {
      h += '<span class="badge warn">' + esc(fill(ui['ed.agendaOver'], { o: t.overMin })) + '</span>';
    } else {
      h += '<span class="badge ok">' + esc(fill(ui['ed.agendaBuffer'], { b: t.buffer })) + '</span>';
    }
    el.innerHTML = h;
  }
  function syncStaticInputs() {
    var mt = $('#meetingTitleInput'); if (mt) mt.value = state.meetingTitle;
    var fc = $('#facilitatorInput'); if (fc) fc.value = state.facilitator;
    var hc = $('#headcountInput'); if (hc) hc.value = state.headcount;
    var ah = $('#avgHourlyInput'); if (ah) ah.value = state.avgHourly;
    var dm = $('#durationInput'); if (dm) dm.value = state.durationMin;
    var sel = $('#recurrenceSelect');
    if (sel) sel.value = state.recurrence;
    $$('[data-sym]').forEach(function (el) { el.textContent = '(' + symOf(state.currency) + ')'; });
  }

  /* ============================================================
   *  The meeting sheet (live preview + A4 print page)
   * ============================================================ */
  function kpiHtml(label, value, cls) {
    return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><span class="kpi-label">' + esc(label) + '</span><span class="kpi-num">' + esc(value) + '</span></div>';
  }
  function renderSheet() {
    var lang = state.lang;
    var ui = DICT[lang].ui;
    var t = calcTotals();
    var h = '';

    h += '<header class="sheet-top">'
      + '<div class="sheet-brand"><span class="sheet-kicker">' + esc(ui['sheet.kicker']) + '</span><span class="sheet-tool">' + esc(ui['sheet.tool']) + '</span></div>'
      + '<div class="sheet-tags"><span class="sheet-tag">2027</span><span class="sheet-tag gold">' + esc(ui['sheet.tagLang']) + '</span></div>'
      + '</header>';

    var title = trimStr(state.meetingTitle);
    var facil = trimStr(state.facilitator);
    h += '<div class="sheet-by">'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.meeting']) + '</span>'
      + (title ? '<span class="v">' + esc(title) + '</span>' : '<span class="v is-empty">' + esc(ui['sheet.meetingPh']) + '</span>')
      + '</span>'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.facilitator']) + '</span>'
      + (facil ? '<span class="v">' + esc(facil) + '</span>' : '<span class="v is-empty">' + esc(ui['sheet.facilitatorPh']) + '</span>')
      + '</span>'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.date']) + '</span><span class="v">' + esc(fmtToday(lang)) + '</span></span>'
      + '</div>';

    h += '<div class="sheet-kpis">'
      + kpiHtml(ui['sheet.kpiMeeting'], fmtMoney(t.perMeeting), '')
      + kpiHtml(ui['sheet.kpiMonthly'], fmtMoney(t.monthly), '')
      + kpiHtml(ui['sheet.kpiAnnual'], fmtMoney(t.annual), 'kpi-save')
      + kpiHtml(ui['sheet.kpiPerMin'], fmtMoney(t.perMin), '')
      + '</div>';

    h += '<p class="sheet-subline">' + esc(fill(ui['sheet.subline'], {
      n: t.people, h: fmtMoney(t.hourly), s: fmtMoney(t.perSec),
      rec: ui['rec.' + state.recurrence], mult: ui['recMult.' + state.recurrence]
    })) + '</p>';

    /* --- Participants & cost --- */
    h += '<section class="sheet-sec">'
      + '<div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.peopleTitle']) + '</h3>'
      + '<span class="sec-note">' + esc(fill(ui['sheet.peopleNote'], { n: t.people, h: fmtMoney(t.hourly) })) + '</span></div>';
    if (state.mode === 'role') {
      if (!state.roles.length) {
        h += '<p class="fine-print" style="margin:6px 0 4px;">' + esc(ui['sheet.noRoles']) + '</p>';
      } else {
        h += '<p class="table-hint" aria-hidden="true">' + esc(ui['sheet.tableHint']) + '</p>';
        h += '<div class="table-scroll"><table class="subtable"><thead><tr>'
          + '<th class="c-no" scope="col">' + esc(ui['sheet.colNo']) + '</th>'
          + '<th scope="col">' + esc(ui['sheet.colRole']) + '</th>'
          + '<th class="c-num" scope="col">' + esc(ui['sheet.colPeople']) + '</th>'
          + '<th class="c-num" scope="col">' + esc(ui['sheet.colHourly']) + '</th>'
          + '<th class="c-num" scope="col">' + esc(ui['sheet.colCost']) + '</th>'
          + '</tr></thead><tbody>';
        state.roles.forEach(function (r, i) {
          var nm = trimStr(r.name);
          var cnt = Math.max(0, num(r.count));
          var hr = Math.max(0, num(r.hourly));
          var cost = hr * cnt * t.planned / 60;
          h += '<tr>'
            + '<td class="c-no">' + pad2(i + 1) + '</td>'
            + '<td class="c-sub"><span class="st-name' + (nm ? '' : ' is-placeholder') + '">' + esc(nm || ui['ed.roleNamePh']) + '</span></td>'
            + '<td class="c-num">' + cnt + '</td>'
            + '<td class="c-num">' + esc(fmtMoney(hr)) + '</td>'
            + '<td class="c-num">' + esc(fmtMoney(cost)) + '</td>'
            + '</tr>';
        });
        h += '</tbody><tfoot><tr>'
          + '<td class="t-label" colspan="2">' + esc(fill(ui['sheet.totalPeople'], { n: t.people })) + '</td>'
          + '<td class="c-num">' + t.people + '</td>'
          + '<td class="c-num">' + esc(fmtMoney(t.hourly)) + '</td>'
          + '<td class="c-num">' + esc(fmtMoney(t.perMeeting)) + '</td>'
          + '</tr></tfoot></table></div>';
      }
    } else {
      h += '<p class="table-hint" aria-hidden="true">' + esc(ui['sheet.tableHint']) + '</p>';
      h += '<div class="table-scroll"><table class="subtable"><thead><tr>'
        + '<th class="c-no" scope="col">' + esc(ui['sheet.colNo']) + '</th>'
        + '<th scope="col">' + esc(ui['sheet.colRole']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colPeople']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colHourly']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colCost']) + '</th>'
        + '</tr></thead><tbody>'
        + '<tr>'
        + '<td class="c-no">01</td>'
        + '<td class="c-sub"><span class="st-name">' + esc(ui['sheet.avgRole']) + '</span></td>'
        + '<td class="c-num">' + t.people + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(num(state.avgHourly))) + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(t.perMeeting)) + '</td>'
        + '</tr>'
        + '</tbody><tfoot><tr>'
        + '<td class="t-label" colspan="2">' + esc(fill(ui['sheet.totalPeople'], { n: t.people })) + '</td>'
        + '<td class="c-num">' + t.people + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(t.hourly)) + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(t.perMeeting)) + '</td>'
        + '</tr></tfoot></table></div>';
    }
    h += '</section>';

    /* --- Timeboxed agenda --- */
    h += '<section class="sheet-sec"><div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.agendaTitle']) + '</h3>'
      + '<span class="sec-right"><span class="sec-note">' + esc(fill(ui['sheet.agendaNote'], { a: t.agendaTotal, p: t.planned })) + '</span>'
      + (t.agendaTotal > t.planned
        ? '<span class="sec-badge warn">' + esc(fill(ui['sheet.agendaOver'], { o: t.overMin })) + '</span>'
        : '<span class="sec-badge ok">' + esc(fill(ui['sheet.agendaBuffer'], { b: t.buffer })) + '</span>')
      + '</span></div>';
    if (!state.agenda.length) {
      h += '<p class="fine-print" style="margin:6px 0 4px;">' + esc(ui['sheet.agendaEmpty']) + '</p>';
    } else {
      h += '<p class="table-hint" aria-hidden="true">' + esc(ui['sheet.tableHint']) + '</p>';
      h += '<div class="table-scroll"><table class="subtable"><thead><tr>'
        + '<th class="c-no" scope="col">' + esc(ui['sheet.colNo']) + '</th>'
        + '<th scope="col">' + esc(ui['sheet.colTopic']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colMin']) + '</th>'
        + '<th scope="col">' + esc(ui['sheet.colPresenter']) + '</th>'
        + '<th class="c-chk" scope="col">' + esc(ui['sheet.colDone']) + '</th>'
        + '</tr></thead><tbody>';
      state.agenda.forEach(function (a, i) {
        var nm = trimStr(a.title);
        var isCur = (i === t.curIdx);
        var cls = 'ag-row' + (a.done ? ' is-done' : '') + (isCur ? ' is-current' : '');
        h += '<tr class="' + cls + '">'
          + '<td class="c-no">' + pad2(i + 1) + '</td>'
          + '<td class="c-sub"><span class="st-name ag-title' + (nm ? '' : ' is-placeholder') + '">' + esc(nm || ui['ed.agendaTitlePh'])
          + (isCur ? '<span class="ag-now">' + esc(ui['sheet.nowTag']) + '</span>' : '') + '</span></td>'
          + '<td class="c-num">' + Math.max(0, num(a.minutes)) + '</td>'
          + '<td class="c-presenter">' + esc(trimStr(a.presenter)) + '</td>'
          + '<td class="c-chk"><span class="chk-box' + (a.done ? ' is-done' : '') + '">' + (a.done ? '✓' : '') + '</span></td>'
          + '</tr>';
      });
      h += '</tbody><tfoot><tr>'
        + '<td class="t-label" colspan="2">' + esc(fill(ui['sheet.agendaTotal'], { a: t.agendaTotal, p: t.planned })) + '</td>'
        + '<td class="c-num">' + t.agendaTotal + '</td>'
        + '<td></td><td></td>'
        + '</tr></tfoot></table></div>';
    }
    h += '</section>';

    /* --- Timer summary --- */
    var started = t.elapsedMs > 0;
    h += '<div class="sheet-timer' + (t.over ? ' is-over' : '') + '" id="sheetTimer">'
      + '<span>' + esc(ui['sheet.timerTitle']) + ' · <span class="st-clock" id="sheetTimerClock">' + esc(fmtClock(t.elapsedSec)) + '</span></span>'
      + '<span><span class="st-cost" id="sheetTimerCost">' + esc(fmtMoney(t.elapsedCost)) + '</span> '
      + '<span id="sheetTimerSub">' + esc(started ? fill(ui['sheet.timerBudget'], { b: fmtMoney(t.perMeeting), p: Math.round(t.pct) }) : ui['sheet.timerNotStarted']) + '</span></span>'
      + '</div>';

    h += '<footer class="sheet-foot"><span>Naengsu Studio · ' + esc(ui['sheet.foot']) + '</span><span>aniag8043-debug.github.io/meeting-cost</span></footer>';

    var inner = $('#sheetInner');
    if (inner) inner.innerHTML = h;
  }

  function updateStats() {
    var t = calcTotals();
    var a = $('#statMeeting'); if (a) a.textContent = fmtMoney(t.perMeeting);
    var b = $('#statMonthly'); if (b) b.textContent = fmtMoney(t.monthly);
    var c = $('#statAnnual'); if (c) c.textContent = fmtMoney(t.annual);
  }
  function updatePreviewMeta() {
    var el = $('#previewMeta');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    el.textContent = fill(ui['prev.meta'], { n: t.people, m: fmtMoney(t.perMeeting), y: fmtMoney(t.annual) });
  }
  function updateTimerMeta() {
    var el = $('#timerMeta');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var title = trimStr(state.meetingTitle) || ui['sheet.meetingPh'];
    el.textContent = fill(ui['timer.meta'], { title: title, n: t.people, h: fmtMoney(t.hourly) });
  }

  /* ============================================================
   *  Live timer
   * ============================================================ */
  function timerStatusKeyAndClass(t) {
    if (t.over) return { key: 'timer.statusOver', cls: 'is-over' };
    if (timer.running) return { key: 'timer.statusRunning', cls: 'is-running' };
    if (timer.elapsedMs > 0) return { key: 'timer.statusPaused', cls: 'is-paused' };
    return { key: 'timer.statusReady', cls: '' };
  }
  function updateTimerUI() {
    var ui = DICT[state.lang].ui;
    var t = calcTotals();

    var clock = $('#timerClock'); if (clock) clock.textContent = fmtClock(t.elapsedSec);
    var status = $('#timerStatus');
    if (status) {
      var sc = timerStatusKeyAndClass(t);
      status.textContent = ui[sc.key];
      status.className = 'timer-status' + (sc.cls ? ' ' + sc.cls : '');
    }
    var cost = $('#timerCost'); if (cost) cost.textContent = fmtMoney(t.elapsedCost);
    var sub = $('#timerSub'); if (sub) sub.textContent = fill(ui['timer.ofBudget'], { b: fmtMoney(t.perMeeting), p: Math.round(t.pct) });
    var pm = $('#tmPerMin'); if (pm) pm.textContent = fmtMoney(t.perMin);
    var ps = $('#tmPerSec'); if (ps) ps.textContent = fmtMoney(t.perSec);
    var tp = $('#tmPlanned'); if (tp) tp.textContent = fmtTimebox(t.planned);

    var fillEl = $('#timerFill');
    if (fillEl) {
      fillEl.style.width = Math.min(100, Math.max(0, t.pct)).toFixed(1) + '%';
      fillEl.className = 'timer-fill' + (t.over ? ' is-over' : (t.pct >= 80 ? ' is-warn' : ''));
    }
    var overChip = $('#timerOver');
    if (overChip) {
      overChip.hidden = !t.over;
      if (t.over) overChip.textContent = fill(ui['timer.overChip'], { t: fmtClock(t.elapsedSec - t.planned * 60) });
    }

    // Now chip — current agenda item
    var now = $('#timerNow');
    if (now) {
      if (!state.agenda.length) {
        now.className = 'timer-now is-empty';
        now.innerHTML = '<span class="now-chip">' + esc(ui['timer.nowLabel']) + '</span><span>' + esc(ui['timer.nowNone']) + '</span>';
      } else if (t.curIdx < 0) {
        now.className = 'timer-now is-empty';
        now.innerHTML = '<span class="now-chip">' + esc(ui['timer.nowLabel']) + '</span><span>' + esc(ui['timer.nowAllDone']) + '</span>';
      } else {
        var a = state.agenda[t.curIdx];
        var nm = trimStr(a.title) || ui['ed.agendaTitlePh'];
        var timeTxt, timeCls = 'now-time';
        if (t.elapsedSec < t.curStart) {
          timeTxt = fill(ui['timer.nowStarts'], { t: fmtClock(t.curStart - t.elapsedSec) });
        } else if (t.elapsedSec <= t.curEnd) {
          timeTxt = fill(ui['timer.nowRemaining'], { t: fmtClock(t.curEnd - t.elapsedSec) });
        } else {
          timeTxt = fill(ui['timer.nowOver'], { t: fmtClock(t.elapsedSec - t.curEnd) });
          timeCls += ' is-over';
        }
        now.className = 'timer-now';
        now.innerHTML = '<span class="now-chip">' + esc(ui['timer.nowLabel']) + '</span>'
          + '<span class="now-title">' + esc((t.curIdx + 1) + ' · ' + nm) + '</span>'
          + '<span class="' + timeCls + '">' + esc(timeTxt) + '</span>';
      }
    }

    // Sheet timer line (only the numbers change on tick)
    var stc = $('#sheetTimerClock'); if (stc) stc.textContent = fmtClock(t.elapsedSec);
    var stCost = $('#sheetTimerCost'); if (stCost) stCost.textContent = fmtMoney(t.elapsedCost);
    var stSub = $('#sheetTimerSub');
    if (stSub) stSub.textContent = t.elapsedMs > 0 ? fill(ui['sheet.timerBudget'], { b: fmtMoney(t.perMeeting), p: Math.round(t.pct) }) : ui['sheet.timerNotStarted'];
    var stBox = $('#sheetTimer'); if (stBox) stBox.className = 'sheet-timer' + (t.over ? ' is-over' : '');

    var startBtn = $('#timerStartBtn'); if (startBtn) startBtn.disabled = timer.running;
    var pauseBtn = $('#timerPauseBtn'); if (pauseBtn) pauseBtn.disabled = !timer.running;
  }
  function timerTick() {
    if (!timer.running) return;
    timer.elapsedMs = Date.now() - timer.startedAt;
    updateTimerUI();
    var bucket = Math.floor(timer.elapsedMs / 5000);
    if (bucket !== timer.lastSaveBucket) {
      timer.lastSaveBucket = bucket;
      state.timerElapsedMs = timer.elapsedMs;
      scheduleSave();
    }
  }
  function timerStart() {
    if (timer.running) return;
    timer.startedAt = Date.now() - timer.elapsedMs;
    timer.running = true;
    timer.lastSaveBucket = Math.floor(timer.elapsedMs / 5000);
    if (timer.tickId) clearInterval(timer.tickId);
    timer.tickId = setInterval(timerTick, 200);
    updateTimerUI();
  }
  function timerPause() {
    if (!timer.running) return;
    timer.elapsedMs = Date.now() - timer.startedAt;
    timer.running = false;
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
    state.timerElapsedMs = timer.elapsedMs;
    updateTimerUI();
    saveState();
  }
  function timerStopHard() {
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
    timer.running = false;
    timer.elapsedMs = 0;
    timer.startedAt = 0;
    state.timerElapsedMs = 0;
  }

  function renderAll() {
    renderSheet();
    updateStats();
    updatePreviewMeta();
    updateTimerMeta();
    updateBurn();
    updateAgendaSummary();
    updateTimerUI();
    syncCounts();
  }

  /* ============================================================
   *  Actions
   * ============================================================ */
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function clearSample() {
    if (state.samplePreset) {
      state.samplePreset = null;
      syncPresetButtons();
    }
  }
  function applyPreset(id, opts) {
    var pd = presetData(id, state.lang);
    if (!pd) return;
    state.meetingTitle = pd.meetingTitle;
    state.mode = 'role';
    state.headcount = pd.headcount;
    state.avgHourly = pd.avgHourly;
    state.roles = pd.roles;
    state.durationMin = pd.durationMin;
    state.recurrence = pd.recurrence;
    state.agenda = pd.agenda;
    state.samplePreset = id;
    if (!opts || !opts.keepTimer) timerStopHard();
    rebuildControls();
    syncStaticInputs();
    renderAll();
    saveState();
    if (!opts || !opts.silent) toast(fill(DICT[state.lang].ui['toast.preset'], { name: pd.name }));
  }
  function addRole() {
    if (state.roles.length >= MAX_ROLES) return;
    state.roles.push(blankRole());
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    var rows = $$('#roleList .role-row');
    var last = rows[rows.length - 1];
    if (last) { var inp = last.querySelector('[data-f="name"]'); if (inp) inp.focus(); }
  }
  function removeRole(id) {
    var i = -1;
    for (var k = 0; k < state.roles.length; k++) { if (state.roles[k].id === id) { i = k; break; } }
    if (i < 0) return;
    state.roles.splice(i, 1);
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.deletedRole']);
  }
  function addAgenda() {
    if (state.agenda.length >= MAX_AGENDA) return;
    state.agenda.push(blankAgenda());
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    var cards = $$('#agendaList .agenda-card');
    var last = cards[cards.length - 1];
    if (last) { var inp = last.querySelector('[data-f="title"]'); if (inp) inp.focus(); }
  }
  function removeAgenda(id) {
    var i = -1;
    for (var k = 0; k < state.agenda.length; k++) { if (state.agenda[k].id === id) { i = k; break; } }
    if (i < 0) return;
    state.agenda.splice(i, 1);
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.deletedAgenda']);
  }
  function resetAll() {
    var ui = DICT[state.lang].ui;
    if (!window.confirm(ui['ed.resetAsk'])) return;
    state.meetingTitle = ''; state.facilitator = '';
    state.mode = 'headcount'; state.headcount = 1;
    state.avgHourly = (state.currency === 'krw') ? 0 : 0;
    state.roles = []; state.durationMin = 60; state.recurrence = 'once'; state.agenda = [];
    state.samplePreset = null;
    timerStopHard();
    rebuildControls();
    syncStaticInputs();
    renderAll();
    saveState();
    toast(ui['ed.resetToast']);
  }
  function setMode(mode) {
    if (mode !== 'headcount' && mode !== 'role') return;
    if (state.mode === mode) return;
    state.mode = mode;
    clearSample();
    syncModeButtons();
    renderAll();
    saveState();
  }
  function setLang(l) {
    if (l !== 'en' && l !== 'ko') return;
    if (state.lang === l) return;
    var newCur = currencyOf(l);
    var oldCur = state.currency;
    state.lang = l;
    state.currency = newCur;
    if (oldCur !== newCur) {
      if (state.samplePreset) {
        applyLang();
        applyPreset(state.samplePreset, { keepTimer: true, silent: true });
        return; // applyPreset already saved & rendered
      }
      state.avgHourly = convertAmount(state.avgHourly, oldCur, newCur);
      state.roles.forEach(function (r) { r.hourly = convertAmount(r.hourly, oldCur, newCur); });
    }
    applyLang();
    rebuildControls();
    syncStaticInputs();
    renderAll();
    saveState();
  }

  /* ============================================================
   *  Export (JSON / CSV) — pure browser Blob download
   * ============================================================ */
  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 600);
    } catch (e) { /* ignore */ }
  }
  function exportBaseName() {
    var dt = new Date();
    return 'meeting-cost-' + dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }
  function localIsoDate() {
    var dt = new Date();
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }
  function buildParticipantRows() {
    var t = calcTotals();
    if (state.mode === 'role') {
      return state.roles.map(function (r, i) {
        var cnt = Math.max(0, num(r.count));
        var hr = Math.max(0, num(r.hourly));
        return {
          index: i + 1, role: r.name, people: cnt, hourly: hr,
          costPerMeeting: round2(hr * cnt * t.planned / 60)
        };
      });
    }
    return [{
      index: 1, role: (DICT[state.lang].ui['sheet.avgRole']), people: t.people,
      hourly: num(state.avgHourly), costPerMeeting: round2(t.perMeeting)
    }];
  }
  function exportJson() {
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var payload = {
      tool: 'Naengsu Studio · 2027 Meeting Cost & Agenda Timer',
      version: 1,
      exportedAt: new Date().toISOString(),
      language: state.lang,
      currency: state.currency === 'krw' ? 'KRW' : 'USD',
      exchangeRate: { krwPerUsd: RATE_KRW },
      meeting: {
        title: state.meetingTitle,
        facilitator: state.facilitator,
        date: localIsoDate()
      },
      setup: {
        mode: state.mode,
        headcount: num(state.headcount),
        avgHourly: num(state.avgHourly),
        durationMinutes: t.planned,
        recurrence: state.recurrence,
        recurrenceLabel: ui['rec.' + state.recurrence],
        monthlyFactor: Math.round(recurrenceFactors(state.recurrence).monthly * 100) / 100,
        annualFactor: recurrenceFactors(state.recurrence).annual
      },
      totals: {
        attendees: t.people,
        hourlyBurnRate: round2(t.hourly),
        perMinute: round2(t.perMin),
        perSecond: Math.round(t.perSec * 10000) / 10000,
        costPerMeeting: round2(t.perMeeting),
        monthlyCost: round2(t.monthly),
        annualCost: round2(t.annual)
      },
      participants: buildParticipantRows(),
      agenda: state.agenda.map(function (a, i) {
        return { index: i + 1, title: a.title, minutes: Math.max(0, num(a.minutes)), presenter: a.presenter, done: !!a.done };
      }),
      agendaSummary: {
        totalMinutes: t.agendaTotal, plannedMinutes: t.planned,
        bufferMinutes: t.buffer, overMinutes: t.overMin,
        currentIndex: t.curIdx >= 0 ? t.curIdx + 1 : null
      },
      timer: {
        elapsedSeconds: Math.round(t.elapsedSec),
        elapsedCost: round2(t.elapsedCost),
        running: timer.running
      }
    };
    download(exportBaseName() + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    toast(ui['toast.exportJson']);
  }
  function csvCell(v) {
    var s = v == null ? '' : String(v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function buildCsv() {
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var rows = [];
    rows.push([ui['csv.title']]);
    rows.push([ui['csv.meeting'], state.meetingTitle]);
    rows.push([ui['csv.facilitator'], state.facilitator]);
    rows.push([ui['csv.exported'], new Date().toISOString()]);
    rows.push([ui['csv.currency'], state.currency === 'krw' ? 'KRW' : 'USD']);
    rows.push([ui['csv.recurrence'], ui['rec.' + state.recurrence]]);
    rows.push([ui['csv.duration'], t.planned]);
    rows.push([ui['csv.attendees'], t.people]);
    rows.push([ui['csv.hourly'], round2(t.hourly)]);
    rows.push([ui['csv.perMeeting'], round2(t.perMeeting)]);
    rows.push([ui['csv.monthly'], round2(t.monthly)]);
    rows.push([ui['csv.annual'], round2(t.annual)]);
    rows.push([ui['csv.perMinute'], round2(t.perMin)]);
    rows.push([ui['csv.perSecond'], Math.round(t.perSec * 10000) / 10000]);
    rows.push([]);
    rows.push([ui['csv.peopleSection']]);
    rows.push([ui['csv.no'], ui['csv.role'], ui['csv.people'], ui['csv.hourlyCol'], ui['csv.costPerMeeting']]);
    buildParticipantRows().forEach(function (p) {
      rows.push([String(p.index), p.role, String(p.people), p.hourly, p.costPerMeeting]);
    });
    rows.push([ui['csv.total'], '', String(t.people), round2(t.hourly), round2(t.perMeeting)]);
    rows.push([]);
    rows.push([ui['csv.agendaSection']]);
    rows.push([ui['csv.no'], ui['csv.topic'], ui['csv.minutes'], ui['csv.presenter'], ui['csv.done']]);
    state.agenda.forEach(function (a, i) {
      rows.push([String(i + 1), a.title, String(Math.max(0, num(a.minutes))), a.presenter, a.done ? ui['csv.yes'] : ui['csv.noVal']]);
    });
    rows.push([ui['csv.total'], '', String(t.agendaTotal), '', '']);
    rows.push([]);
    rows.push([ui['csv.timerElapsed'], Math.round(t.elapsedSec)]);
    rows.push([ui['csv.timerCost'], round2(t.elapsedCost)]);
    return '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  function exportCsv() {
    download(exportBaseName() + '.csv', buildCsv(), 'text/csv;charset=utf-8');
    toast(DICT[state.lang].ui['toast.exportCsv']);
  }

  /* ============================================================
   *  Events
   * ============================================================ */
  function onRoleInput(e) {
    var tgt = e.target;
    if (!tgt || !tgt.getAttribute) return;
    var f = tgt.getAttribute('data-f');
    if (!f) return;
    var row = tgt.closest ? tgt.closest('.role-row') : null;
    if (!row) return;
    var r = findRole(row.getAttribute('data-id'));
    if (!r) return;
    if (f === 'name') r.name = String(tgt.value || '').slice(0, ROLE_NAME_MAX);
    else if (f === 'count') r.count = clamp(Math.round(num(tgt.value)), 0, 99);
    else if (f === 'hourly') r.hourly = clamp(num(tgt.value), 0, 1000000000);
    else return;
    clearSample();
    renderAll();
    scheduleSave();
  }
  function onRoleClick(e) {
    var tgt = e.target.closest ? e.target.closest('[data-act="del"]') : null;
    if (!tgt) return;
    var row = tgt.closest('.role-row');
    if (!row) return;
    removeRole(row.getAttribute('data-id'));
  }
  function onAgendaInput(e) {
    var tgt = e.target;
    if (!tgt || !tgt.getAttribute) return;
    var f = tgt.getAttribute('data-f');
    if (!f) return;
    var card = tgt.closest ? tgt.closest('.agenda-card') : null;
    if (!card) return;
    var a = findAgenda(card.getAttribute('data-id'));
    if (!a) return;
    if (f === 'title') a.title = String(tgt.value || '').slice(0, 60);
    else if (f === 'minutes') a.minutes = clamp(Math.round(num(tgt.value)), 0, 1440);
    else if (f === 'presenter') a.presenter = String(tgt.value || '').slice(0, PRESENTER_MAX);
    else return;
    clearSample();
    renderAll();
    scheduleSave();
  }
  function onAgendaChange(e) {
    var tgt = e.target;
    if (!tgt || !tgt.getAttribute) return;
    if (tgt.getAttribute('data-f') !== 'done') return;
    var card = tgt.closest ? tgt.closest('.agenda-card') : null;
    if (!card) return;
    var a = findAgenda(card.getAttribute('data-id'));
    if (!a) return;
    a.done = !!tgt.checked;
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
  }
  function onAgendaClick(e) {
    var tgt = e.target.closest ? e.target.closest('[data-act="del"]') : null;
    if (!tgt) return;
    var card = tgt.closest('.agenda-card');
    if (!card) return;
    removeAgenda(card.getAttribute('data-id'));
  }

  function init() {
    state = loadState();
    timer.elapsedMs = state.timerElapsedMs || 0;

    applyLang();
    rebuildControls();
    syncStaticInputs();
    renderAll();

    // language toggle
    $$('.lang-toggle button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });

    // static inputs
    var mt = $('#meetingTitleInput');
    if (mt) mt.addEventListener('input', function () {
      state.meetingTitle = mt.value.slice(0, TITLE_MAX);
      clearSample();
      renderSheet();
      updateTimerMeta();
      scheduleSave();
    });
    var fc = $('#facilitatorInput');
    if (fc) fc.addEventListener('input', function () {
      state.facilitator = fc.value.slice(0, FACIL_MAX);
      renderSheet();
      scheduleSave();
    });
    var hc = $('#headcountInput');
    if (hc) hc.addEventListener('input', function () {
      state.headcount = clamp(Math.round(num(hc.value)), 0, 99);
      renderAll(); scheduleSave();
    });
    var ah = $('#avgHourlyInput');
    if (ah) ah.addEventListener('input', function () {
      state.avgHourly = clamp(num(ah.value), 0, 1000000000);
      renderAll(); scheduleSave();
    });
    var dm = $('#durationInput');
    if (dm) dm.addEventListener('input', function () {
      state.durationMin = clamp(Math.round(num(dm.value)), 0, 1440);
      renderAll(); scheduleSave();
    });
    var rs = $('#recurrenceSelect');
    if (rs) rs.addEventListener('change', function () {
      if (RECURRENCES.indexOf(rs.value) < 0) return;
      state.recurrence = rs.value;
      clearSample();
      renderAll(); saveState();
    });

    // mode toggle
    $$('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });

    // roles
    var rl = $('#roleList');
    if (rl) {
      rl.addEventListener('input', onRoleInput);
      rl.addEventListener('click', onRoleClick);
    }
    var ar = $('#addRoleBtn'); if (ar) ar.addEventListener('click', addRole);

    // agenda
    var al = $('#agendaList');
    if (al) {
      al.addEventListener('input', onAgendaInput);
      al.addEventListener('change', onAgendaChange);
      al.addEventListener('click', onAgendaClick);
    }
    var aa = $('#addAgendaBtn'); if (aa) aa.addEventListener('click', addAgenda);

    // presets
    $$('#presetGrid [data-preset]').forEach(function (b) {
      b.addEventListener('click', function () { applyPreset(b.getAttribute('data-preset')); });
    });

    // reset
    var rb = $('#resetBtn'); if (rb) rb.addEventListener('click', resetAll);

    // export + print
    var ej = $('#exportJsonBtn'); if (ej) ej.addEventListener('click', exportJson);
    var ec = $('#exportCsvBtn'); if (ec) ec.addEventListener('click', exportCsv);
    var pb = $('#printBtn'); if (pb) pb.addEventListener('click', function () { window.print(); });
    var hpb = $('#heroPrintBtn'); if (hpb) hpb.addEventListener('click', function () { window.print(); });

    // timer buttons
    var ts = $('#timerStartBtn'); if (ts) ts.addEventListener('click', timerStart);
    var tp = $('#timerPauseBtn'); if (tp) tp.addEventListener('click', timerPause);
    var tr = $('#timerResetBtn'); if (tr) tr.addEventListener('click', function () {
      timerStopHard();
      updateTimerUI();
      saveState();
    });

    // persist elapsed time when leaving the page
    window.addEventListener('beforeunload', function () {
      if (timer.running) {
        timer.elapsedMs = Date.now() - timer.startedAt;
      }
      state.timerElapsedMs = timer.elapsedMs;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({
          lang: state.lang, currency: state.currency,
          meetingTitle: state.meetingTitle, facilitator: state.facilitator,
          mode: state.mode, headcount: state.headcount, avgHourly: state.avgHourly,
          roles: state.roles, durationMin: state.durationMin, recurrence: state.recurrence,
          agenda: state.agenda, samplePreset: state.samplePreset,
          timerElapsedMs: state.timerElapsedMs
        }));
      } catch (e) { /* ignore */ }
    });

    updateTimerUI();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
