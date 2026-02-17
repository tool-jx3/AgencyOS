import type { AgentSummary, AnomalySummary, Campaign, MissionSummary, QAKey, QAProfile, QAStat } from '@/lib/types'
import { QA_CATEGORIES } from '@/lib/types'

const createQAProfile = (overrides: Partial<Record<QAKey, QAStat>> = {}): QAProfile =>
  QA_CATEGORIES.reduce((profile, { key }) => {
    profile[key] = overrides[key] ?? { current: 1, max: 3 }
    return profile
  }, {} as QAProfile)

export const mockCampaign: Campaign = {
  id: 'tri-404',
  name: '三聯城第404分部',
  divisionCode: 'DIV-404',
  location: '三聯城 · 舊商業區',
  status: 'active',
  styleTags: ['職場喜劇', '高混沌'],
  contentFlags: ['內容-情感操控', '內容-精神壓力'],
  defaultRules: ['A4', 'B2', 'F1'],
  nextMissionId: 'msn-018',
  // initial on-duty general manager (empty by default)
  generalManager: '',
  updatedAt: new Date().toISOString(),
}

export const mockAgents: AgentSummary[] = [
  {
    id: 'agent-x',
    codename: 'Agent X',
    arcAnomaly: 'Glitch',
    arcReality: 'Overbooked',
    arcRole: 'Intern',
    qa: createQAProfile({
      focus: { current: 4, max: 7 },
      deceit: { current: 3, max: 6 },
      vitality: { current: 5, max: 7 },
      empathy: { current: 2, max: 6 },
      initiative: { current: 5, max: 8 },
      resilience: { current: 4, max: 7 },
      presence: { current: 3, max: 6 },
      expertise: { current: 6, max: 9 },
      mystique: { current: 4, max: 7 },
    }),
    awards: 15,
    reprimands: 2,
  status: 'active',
  awardsDelta: 0,
  reprimandsDelta: 0,
    claims: [
      {
        id: 'claim-ax-01',
        itemName: '一次性收容裝備包',
        category: '收容裝備',
        reason: '執行 MSN-017 任務時需要額外防護與收容工具',
        claimedAt: new Date().toISOString(),
        status: 'approved',
      },
    ],
  },
  {
    id: 'agent-lotus',
    codename: 'Lotus',
    arcAnomaly: 'Whisper',
    arcReality: 'Caretaker',
    arcRole: 'PR',
    qa: createQAProfile({
      focus: { current: 6, max: 8 },
      deceit: { current: 5, max: 8 },
      vitality: { current: 4, max: 6 },
      empathy: { current: 7, max: 9 },
      initiative: { current: 3, max: 6 },
      resilience: { current: 5, max: 7 },
      presence: { current: 6, max: 9 },
      expertise: { current: 5, max: 8 },
      mystique: { current: 4, max: 7 },
    }),
    awards: 7,
    reprimands: 4,
    status: 'resting',
    awardsDelta: 0,
    reprimandsDelta: 0,
  },
]

export const mockMissions: MissionSummary[] = [
  {
    id: 'msn-017',
    code: 'MSN-017',
    name: '市場破壞 · 霓虹直播間',
    type: 'disruption',
    status: 'active',
    chaos: 5,
    looseEnds: 3,
    realityRequestsFailed: 0,
    scheduledDate: new Date().toISOString(),
    optionalObjectiveHint: '完成 2 / 4 個可選目標 · 獎勵 +3 嘉獎',
    expectedAgents: 'Agent X · Lotus · Sugarcoat',
    goalsSummary: '破壞品牌信任 / 擾亂直播算法',
  },
  {
    id: 'msn-018',
    code: 'MSN-018',
    name: '收容 · Whisper 低語者',
    type: 'containment',
    status: 'planning',
    chaos: 2,
    looseEnds: 1,
   realityRequestsFailed: 0,
    scheduledDate: new Date(Date.now() + 86400000).toISOString(),
    optionalObjectiveHint: '記錄 3 次低語樣本 · 獎勵+1 嘉獎',
    expectedAgents: 'Agent X · Lotus',
    goalsSummary: '捕獲 Whisper-β / 控制散逸端',
  },
]

export const mockAnomalies: AnomalySummary[] = [
  {
    id: 'an-01',
    codename: 'Absence-14',
    focus: '恐懼 · 沉默',
    domain: '公共圖書館夜班',
    status: 'contained',
  },
  {
    id: 'an-02',
    codename: 'Growth-77',
    focus: '貪婪 · 促銷',
    domain: '大型商場促銷周',
    status: 'active',
  },
]
