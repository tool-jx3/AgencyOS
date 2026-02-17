import type { StateCreator } from 'zustand'
import type { Requisition } from '@/lib/types'
import { makeCrud } from './slice-helpers'

export interface RequisitionSlice {
  requisitions: Requisition[]
  createRequisition: (payload: Omit<Requisition, 'id' | 'createdAt' | 'updatedAt'>) => Requisition
  updateRequisition: (id: string, payload: Partial<Omit<Requisition, 'id'>>) => void
  deleteRequisition: (id: string) => void
  toggleRequisitionStar: (id: string) => void
  reorderRequisitions: (sourceId: string, targetId: string) => void
  importRequisitions: (items: Omit<Requisition, 'id' | 'createdAt' | 'updatedAt'>[], mode: 'append' | 'overwrite') => void
}

export const createRequisitionSlice: StateCreator<
  RequisitionSlice,
  [],
  [],
  RequisitionSlice
> = (set, get) => {
  const crud = makeCrud<Requisition>('requisitions', set, get, {
    onCreate: (item) => ({
      ...item,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString(),
    }),
  })

  return {
    requisitions: [],
    createRequisition: (payload) => {
      const now = new Date().toISOString()
      return crud.create({
        ...payload,
        createdAt: now,
        updatedAt: now,
      })
    },
    updateRequisition: (id, payload) => {
      crud.update(id, {
        ...payload,
        updatedAt: new Date().toISOString(),
      })
    },
    deleteRequisition: (id) => crud.remove(id),
    toggleRequisitionStar: (id) => {
      const item = get().requisitions.find((r) => r.id === id)
      if (item) {
        crud.update(id, { starred: !item.starred })
      }
    },
    reorderRequisitions: (sourceId, targetId) => {
      set((state) => {
        const items = [...state.requisitions]
        const sourceIndex = items.findIndex((item) => item.id === sourceId)
        const targetIndex = items.findIndex((item) => item.id === targetId)
        if (sourceIndex === -1 || targetIndex === -1) return state
        
        // 同类才能拖拽
        const sourceItem = items[sourceIndex]
        const targetItem = items[targetIndex]
        if (sourceItem.source !== targetItem.source) return state
        
        const [removed] = items.splice(sourceIndex, 1)
        items.splice(targetIndex, 0, removed)
        
        // 更新 order
        return {
          requisitions: items.map((item, index) => ({ ...item, order: index })),
        }
      })
    },
    importRequisitions: (newItems, mode) => {
      const now = new Date().toISOString()
      const itemsWithMeta = newItems.map((item, index) => ({
        ...item,
        id: `import-${Date.now()}-${index}`,
        createdAt: now,
        updatedAt: now,
      }))
      
      set((state) => ({
        requisitions: mode === 'overwrite' 
          ? itemsWithMeta 
          : [...state.requisitions, ...itemsWithMeta],
      }))
    },
  }
}

// 默認申領物數據
export const DEFAULT_HQ_REQUISITIONS: Omit<Requisition, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: "三角機構官方馬克杯", source: "hq", prices: [{label: "12盎司", cost: 3}, {label: "18盎司", cost: 18}], description: "這款時髦的陶瓷馬克杯能盛放任何處於合理溫度範圍內的液體。" },
  { name: "便利迴紋針", source: "hq", prices: [{label: "租賃", cost: 1}, {label: "購買", cost: 15}], description: "這枚一英寸長的金屬迴紋針能讓特工隱秘地儲存任意數量的文件或數字文件。\n將紙質文件扣在一起即可儲存，或將迴紋針的一端插入任何數據埠，即可保存、傳輸或複製數字數據。迴紋針的儲存數據量沒有上限；任意數量的紙張看起來都只會是一疊五張左右、平平無奇的紙。請注意，儲存在迴紋針中的任何資訊都將成為機構財產。" },
  { name: "隨身置物櫃", source: "hq", prices: [{label: "小型租賃", cost: 1}, {label: "大型租賃", cost: 3}, {label: "小型購買", cost: 11}, {label: "大型購買", cost: 33}], description: "這個金屬置物櫃由當值的流形維護，在任務期間可隨時存取：將手中持有的物體伸向身後（以存放物體），或空手伸向身後（以取出物體）。物體在置物櫃中會正常老化和損耗。\n小型置物櫃的尺寸約為一個普通背包大小。大型置物櫃的尺寸約為一個普通車庫大小。" },
  { name: "三角機構企業膳食計劃", source: "hq", prices: [{label: "單次任務膳食計劃", cost: 1}, {label: "永久膳食計劃", cost: 15}], description: "當您從任何餐廳為自己點餐時，只要您只點這份獲准食物清單上的菜品，便可使用機構的公司卡： 咖哩角、可麗餅（摺疊供應）、飯糰、三明治（切成三角形）、披薩或派（按片）、哈曼塔森、箭蟹、瑞士三角巧克力。其他選項必須經您的總經理批准。" },
  { name: "慈善捐款", source: "hq", prices: [{label: "感謝您的捐贈！", cost: 9}], description: "一家隨機抽選的貧困孤兒院將獲得為期一年的資金支持。" },
  { name: "三輪行汽車服務", source: "hq", prices: [{label: "賓客通行證", cost: 1}, {label: "終身會員", cost: 15}], description: "您將被指派一輛自選的私人載具。該載具可以是任何市售的、可在公路上合法行駛的移動物體，其尺寸須足以容納您的整個外勤小隊，並配備任何必要的設施。歸還受損車輛將招致申誡。" },
  { name: "資訊披露協議", source: "hq", prices: [{label: "賓客通行證", cost: 1}, {label: "會員", cost: 15}], description: "受本協議保護的特工授權機構，在雙方都同意的情況下，轉錄其思想並將其他特工的思想植入其心智，以促進特工間的溝通，並使您能無需言語、遠距離地進行交談。所有特工都必須簽署自己的資訊披露協議方可參與。" },
  { name: "三角機構官方運動夾克", source: "hq", prices: [{label: "任意尺碼", cost: 15}], description: "這款輕便透氣的夾克能讓特工在彰顯其無可挑剔品味的同時，保持舒適與行動自如。特工可要求在背後絲網印刷其姓名或呼號，右前胸也預留了空間，可添加特工每次晉升時獲得的刺繡臂章。" },
  { name: "三角家居禮品卡", source: "hq", prices: [{label: "1000美元禮品卡", cost: 1}, {label: "3,000,000美元禮品卡", cost: 66}], description: "在辦公室時，或在任務期間身處購物中心時，您可使用此禮品卡消費，以購買道具、家具、家居用品，以及您調查可能需要的任何其他常見的凡俗物品。商品不得轉售。" },
  { name: "部門調動申請", source: "hq", prices: [{label: "首次", cost: 15}, {label: "此後每次", cost: 30}], description: "感覺自己與當前部門格格不入？可申請將您的職能調動至您當前外勤小隊中尚無代表的任何職能。請注意，您只能在下次任務開始時，才能獲得新職能的初始申領物。" },
  { name: "歷史修正申請", source: "hq", prices: [{label: "所有申請", cost: 99}], description: "您可利用機構的3%閃回計劃，來改寫您過去某個特定的凡俗時刻。這可以涵蓋各種情況，從調整您在一次決定性談話中所說的話，到改變您今早是否在三明治裡加了美乃滋。\n請注意，此項操作無法影響與異常存在的過往互動，包括您自己的私人異常體。" },
  { name: "LMZ\"破天者\"執政官級直升機", source: "hq", prices: [{label: "基礎款", cost: 333}, {label: "防火款", cost: 999}], description: "這架頂尖的機構品牌直升機將您從一切陸地煩惱中解放出來。\"破天者\"擁有可容納多達9名乘客的豪華真皮座椅、超過300海里的航程、140節的巡航速度、可訂製的自動助手以及冷藏杯架，是當之無愧的至尊出行方式。\n不含飛行員培訓。需簽署責任豁免書。" },
]

export const DEFAULT_SIPHON_REQUISITIONS: Omit<Requisition, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: "加速發展", source: "siphon", prices: [{label: "啟用", cost: 7}], description: '啟用「練習」或「為人所知」。' },
  { name: "自我實現", source: "siphon", prices: [{label: "替換能力", cost: 14}], description: '不喜歡你某項異常能力的發展方向？Siphon能讓你的觀察成為最重要的因素，並將你現有的一項能力，替換為你本會因以不同方式回答前一個能力問題而獲得的能力。被替換掉的能力會失去其「已練習」狀態和任何已回答的「為人所知」問題。' },
  { name: "眾多", source: "siphon", prices: [{label: "獲得能力", cost: 21}], description: "從你外勤小隊中無人使用的異常ARC組件處，獲得一項初始異常能力。它可以像正常能力一樣進階為未來的能力。" },
  { name: "潛入", source: "siphon", prices: [{label: "獲得能力", cost: 28}], description: '你獲得能力「潛入」：當你死亡時，你不會返回機構，而是墜入門廳。你可以通過在某個正想著你的人附近現身，來迅速返回現實。當你返回時，選擇你身體的一部分，它將永遠改變以反映你的異常。你不能兩次選擇同一選項：左眼、右眼、口鼻、左手、右手、左臂、右臂、左腳、右腳、左腿、右腿、心臟、胃\n這些改變可能會使你僅僅是存在，就會開始製造散逸端。' },
  { name: "分裂", source: "siphon", prices: [{label: "獲得能力", cost: 42}], description: '你獲得能力「分裂」：你的異常體可以安全地脫離你的身體，並自主行動，持續時間不超過7分鐘。在此期間，你可以獨立地控制兩者；你的人類身體無法使用異常能力，而你的異常形態則會為每個遭遇它的人製造一個散逸端。' },
  { name: "領域創造", source: "siphon", prices: [{label: "獲得能力", cost: 49}], description: '你獲得能力「領域創造」：\n每次任務中，你可以將一個封閉的房間或一個直徑約10公尺的開放空間，建立為你的領域。該空間不能位於另一個異常體的領域之內，也不能與之接觸。在任務結束前，它不會消散。\n你的領域具有以下效果：其他異常體，包括次級異常體，未經你的許可不得進入你的領域。在你的領域中使用異常能力時，成功的擲骰會自動獲得一個額外的 3。\n每次任務中，你可以在你的領域內無需擲骰便使用UNL3ASH一次，僅影響領域內的事物。' },
  { name: "覺醒", source: "siphon", prices: [{label: "獲得能力", cost: 56}], description: "創造一項能完美代表你的全新異常能力，包括一個成功效果、一個三重升華效果和一個失敗效果。" },
]
