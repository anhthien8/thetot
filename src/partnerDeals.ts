export type PartnerDeal = {
  id: string
  bank: string
  cardIds: string[]
  merchant: string
  merchantAliases: string[]
  category: 'Ăn uống' | 'Giải trí' | 'Du lịch' | 'Mua sắm' | 'Siêu thị' | 'Online' | 'Khác'
  benefit: string
  conditions: string
  sourceType: 'official' | 'community'
  sourceUrl: string
  validTo?: string
  confidence: 'high' | 'medium' | 'low'
}

export const partnerDeals: PartnerDeal[] = [
  {
    id: 'tcb-priority-cgv-combo-community',
    bank: 'Techcombank',
    cardIds: ['tcb-visa-sig'],
    merchant: 'CGV',
    merchantAliases: ['cgv', 'rap chieu phim', 'cinema'],
    category: 'Giải trí',
    benefit: 'Mua 2 vé CGV được tặng combo 1 bắp + 2 nước',
    conditions: 'Theo bài review cộng đồng; cần kiểm chứng điều kiện chính thức trên Techcombank/Visa Priority.',
    sourceType: 'community',
    sourceUrl: 'facebook-group-review-the-co-gi-vui',
    confidence: 'medium'
  },
  {
    id: 'tcb-priority-hotel-cashback-community',
    bank: 'Techcombank',
    cardIds: ['tcb-visa-sig'],
    merchant: 'Khách sạn / đặt phòng',
    merchantAliases: ['hotel', 'khach san', 'booking', 'agoda', 'traveloka'],
    category: 'Du lịch',
    benefit: 'Cashback 3% khi đặt phòng khách sạn',
    conditions: 'Theo bài review cộng đồng; cần kiểm chứng điều kiện chính thức.',
    sourceType: 'community',
    sourceUrl: 'facebook-group-review-the-co-gi-vui',
    confidence: 'medium'
  }
]
