import { HourlyTimingSlot, PortalRecord } from '../types/portal';

export const PORTAL_RECORDS: PortalRecord[] = [
  // Latest Results (4 rows)
  {
    id: 'res-upsc-cse-2026',
    category: 'results',
    title: 'UPSC Civil Services Final Result 2026',
    department: 'Union Public Service Commission',
    releaseDate: 'Nov 27, 2026',
    status: 'Declared',
    peakVisitorWindow: '09:00 – 11:00',
    baseViews: 1840,
    avgDurationSec: 215,
    vacancies: '1,056 Posts',
    summary:
      'Final merit list and category-wise cut-off marks published for IAS, IPS, and IFS appointments.',
    sampleRolls: [
      { rollNumber: '0845120', candidateName: 'Aarav Sharma', score: '984 / 2025', outcome: 'Qualified' },
      { rollNumber: '1290441', candidateName: 'Priya Verma', score: '962 / 2025', outcome: 'Qualified' },
      { rollNumber: '3301875', candidateName: 'Rohan Nair', score: '842 / 2025', outcome: 'Not Qualified' },
    ],
  },
  {
    id: 'res-ssc-cgl-2026',
    category: 'results',
    title: 'SSC CGL Tier-II Merit List & Scorecard',
    department: 'Staff Selection Commission',
    releaseDate: 'Nov 25, 2026',
    status: 'Declared',
    peakVisitorWindow: '11:00 – 13:00',
    baseViews: 2490,
    avgDurationSec: 178,
    vacancies: '17,727 Posts',
    summary:
      'Combined Graduate Level Tier-II normalized scores and post-preference verification list.',
    sampleRolls: [
      { rollNumber: '2201458', candidateName: 'Neha Gupta', score: '328 / 390', outcome: 'Qualified' },
      { rollNumber: '2209871', candidateName: 'Vikram Singh', score: '274 / 390', outcome: 'Not Qualified' },
    ],
  },
  {
    id: 'res-ibps-po-2026',
    category: 'results',
    title: 'IBPS PO Mains Exam Result 2026',
    department: 'Institute of Banking Personnel Selection',
    releaseDate: 'Nov 22, 2026',
    status: 'Declared',
    peakVisitorWindow: '14:00 – 16:00',
    baseViews: 1320,
    avgDurationSec: 142,
    vacancies: '4,455 Posts',
    summary:
      'Shortlisted candidates qualified for common interview rounds across participating public sector banks.',
    sampleRolls: [
      { rollNumber: '4412098', candidateName: 'Ananya Iyer', score: '91.5 / 225', outcome: 'Qualified' },
      { rollNumber: '4419902', candidateName: 'Karan Mehta', score: '68.0 / 225', outcome: 'Not Qualified' },
    ],
  },
  {
    id: 'res-rrb-ntpc-2026',
    category: 'results',
    title: 'RRB NTPC Graduate CBT-1 Result',
    department: 'Railway Recruitment Board',
    releaseDate: 'Nov 19, 2026',
    status: 'Declared',
    peakVisitorWindow: '17:00 – 19:00',
    baseViews: 1960,
    avgDurationSec: 164,
    vacancies: '8,113 Posts',
    summary:
      'Zone-wise CBT-1 qualifying list released for Station Master, Goods Train Manager, and Chief Clerk.',
    sampleRolls: [
      { rollNumber: '7710234', candidateName: 'Sandeep Yadav', score: '79.4 / 100', outcome: 'Qualified' },
      { rollNumber: '7718845', candidateName: 'Meera Joshi', score: '61.2 / 100', outcome: 'Not Qualified' },
    ],
  },

  // Admit Cards (4 rows)
  {
    id: 'adm-ctet-dec-2026',
    category: 'admit_cards',
    title: 'CTET December 2026 Hall Ticket',
    department: 'Central Board of Secondary Education',
    releaseDate: 'Nov 27, 2026',
    status: 'Active',
    peakVisitorWindow: '08:00 – 10:00',
    baseViews: 1580,
    avgDurationSec: 128,
    vacancies: 'Paper I & II',
    summary:
      'Exam city slip and official admit card available with reporting shift timing and center code.',
    sampleRolls: [
      { rollNumber: '9104521', candidateName: 'Divya Kulkarni', score: 'Shift 1 · 09:30 AM', outcome: 'Qualified' },
    ],
  },
  {
    id: 'adm-uppsc-pcs-2026',
    category: 'admit_cards',
    title: 'UPPSC PCS Prelims Admit Card',
    department: 'Uttar Pradesh Public Service Commission',
    releaseDate: 'Nov 24, 2026',
    status: 'Active',
    peakVisitorWindow: '10:00 – 12:00',
    baseViews: 1120,
    avgDurationSec: 135,
    vacancies: '220 Posts',
    summary:
      'Download district-wise examination center details and candidate instruction sheet.',
    sampleRolls: [
      { rollNumber: '5512904', candidateName: 'Alok Tiwari', score: 'Lucknow Center 04', outcome: 'Qualified' },
    ],
  },
  {
    id: 'adm-nda-interview-2026',
    category: 'admit_cards',
    title: 'NDA & NA SSB Interview Call Letter',
    department: 'Union Public Service Commission',
    releaseDate: 'Nov 20, 2026',
    status: 'Active',
    peakVisitorWindow: '15:00 – 17:00',
    baseViews: 780,
    avgDurationSec: 192,
    vacancies: '400 Cadets',
    summary:
      'Service Selection Board reporting dates and medical checkup schedule released for qualified applicants.',
    sampleRolls: [
      { rollNumber: '6601189', candidateName: 'Kabir Chauhan', score: 'Bhopal SSB · Dec 08', outcome: 'Qualified' },
    ],
  },
  {
    id: 'adm-ssc-gd-pet-2026',
    category: 'admit_cards',
    title: 'SSC GD Constable PET / PST Call Letter',
    department: 'Central Reserve Police Force',
    releaseDate: 'Nov 18, 2026',
    status: 'Closing Soon',
    peakVisitorWindow: '06:00 – 08:00',
    baseViews: 940,
    avgDurationSec: 118,
    vacancies: '39,481 Posts',
    summary:
      'Physical efficiency test reporting time and ground venue details.',
    sampleRolls: [
      { rollNumber: '8823410', candidateName: 'Manish Kumar', score: '06:00 AM · Ground B', outcome: 'Qualified' },
    ],
  },

  // Latest Jobs (4 rows)
  {
    id: 'job-sbi-clerk-2026',
    category: 'latest_jobs',
    title: 'SBI Junior Associate (Clerk) Recruitment',
    department: 'State Bank of India',
    releaseDate: 'Closes Dec 14',
    status: 'Active',
    peakVisitorWindow: '12:00 – 14:00',
    baseViews: 2210,
    avgDurationSec: 204,
    vacancies: '8,773 Posts',
    summary:
      'Online registration open for graduate candidates across state circles.',
    sampleRolls: [],
  },
  {
    id: 'job-rrb-alp-2026',
    category: 'latest_jobs',
    title: 'RRB Assistant Loco Pilot Notification',
    department: 'Indian Railways',
    releaseDate: 'Closes Dec 09',
    status: 'Closing Soon',
    peakVisitorWindow: '18:00 – 20:00',
    baseViews: 1740,
    avgDurationSec: 186,
    vacancies: '18,799 Posts',
    summary:
      'Centralized employment notice for diploma and ITI-qualified technical applicants.',
    sampleRolls: [],
  },
  {
    id: 'job-isro-sc-2026',
    category: 'latest_jobs',
    title: 'ISRO Scientist / Engineer SC Intake',
    department: 'Indian Space Research Organisation',
    releaseDate: 'Closes Dec 20',
    status: 'Active',
    peakVisitorWindow: '10:00 – 12:00',
    baseViews: 1460,
    avgDurationSec: 230,
    vacancies: '320 Posts',
    summary:
      'Direct recruitment in Electronics, Mechanical, and Computer Science divisions.',
    sampleRolls: [],
  },
  {
    id: 'job-dsssb-tgt-2026',
    category: 'latest_jobs',
    title: 'DSSSB Trained Graduate Teacher Notice',
    department: 'Delhi Subordinate Services Board',
    releaseDate: 'Closes Dec 12',
    status: 'Active',
    peakVisitorWindow: '16:00 – 18:00',
    baseViews: 890,
    avgDurationSec: 155,
    vacancies: '5,118 Posts',
    summary:
      'Subject-wise teaching vacancies for government schools in NCT Delhi.',
    sampleRolls: [],
  },
];

export const BASE_HOURLY_TRAFFIC: HourlyTimingSlot[] = [
  { hour: 6, label: '06:00', visitors: 320, resultClicks: 190, avgTimeSec: 112, topResultTitle: 'SSC GD PET Call Letter' },
  { hour: 8, label: '08:00', visitors: 740, resultClicks: 520, avgTimeSec: 145, topResultTitle: 'CTET Dec Hall Ticket' },
  { hour: 10, label: '10:00', visitors: 1480, resultClicks: 1140, avgTimeSec: 198, topResultTitle: 'UPSC CSE Final Result' },
  { hour: 12, label: '12:00', visitors: 1690, resultClicks: 1320, avgTimeSec: 184, topResultTitle: 'SSC CGL Tier-II Merit' },
  { hour: 14, label: '14:00', visitors: 1240, resultClicks: 890, avgTimeSec: 156, topResultTitle: 'IBPS PO Mains Result' },
  { hour: 16, label: '16:00', visitors: 1120, resultClicks: 810, avgTimeSec: 162, topResultTitle: 'DSSSB TGT Notice' },
  { hour: 18, label: '18:00', visitors: 1560, resultClicks: 1190, avgTimeSec: 175, topResultTitle: 'RRB NTPC CBT-1 Result' },
  { hour: 20, label: '20:00', visitors: 980, resultClicks: 680, avgTimeSec: 140, topResultTitle: 'RRB ALP Notification' },
];
