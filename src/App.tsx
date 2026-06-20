import { useEffect, useMemo, useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, BadgePercent, Bell, Camera, CreditCard, Loader2, Plus, Search, Sparkles, Store, WalletCards } from 'lucide-react'
import { cardCatalog } from './cardsConfig'
import { partnerDeals } from './partnerDeals'
import './App.css'

type Card = { id: string; name: string; bank: string; annualFee: string; bestFor: string[]; affiliateUrl: string; rewards: Reward[] }
type Reward = { category: string; merchantHints: string[]; mcc: string[]; rate: number; cap: string; conditions: string }
type Screen = 'home' | 'mcc' | 'submit' | 'reminder' | 'cards'

const foodHints = ['coffee','cafe','restaurant','nhà hàng','ăn uống','hẻm bia','bia','quán','phở','bún','cơm','lẩu','nướng','beer','pub','bar','starbucks','highlands','phúc long','kfc','lotteria']
const supermarketHints = ['coopmart','winmart','go!','lotte mart','siêu thị','big c','emart','mega market','bach hoa xanh','aeon supermarket']
const onlineHints = ['shopee','lazada','tiki','online','sendo','amazon','tiktok shop','grab','be','gojek']
const travelHints = ['travel','hotel','airline','booking','agoda','vé máy bay','traveloka','klook','trip','resort','vietnam airlines','vietjet']
const fuelHints = ['petrolimex','pv oil','xăng','gas station','shell']
const shoppingHints = ['vincom','aeon','takashimaya','crescent','mall','shopping','uniqlo','zara','department store']

function getCardUrl(cardId: string) {
  return (cardCatalog as Record<string, {affiliateUrl:string}>)[cardId]?.affiliateUrl || '#'
}

const cards: Card[] = [
  { id: 'vpb-stepup', name: 'VPBank StepUp', bank: 'VPBank', annualFee: 'Miễn/tuỳ điều kiện', bestFor: ['Ăn uống', 'Online', 'Ví điện tử'], affiliateUrl: getCardUrl('vpb-stepup'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 8, cap: 'Theo chính sách NH', conditions: 'Hoàn cao nhóm ăn uống/online; cần đạt điều kiện chi tiêu.' },
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 6, cap: 'Theo chính sách NH', conditions: 'Áp dụng theo kỳ ưu đãi.' }
  ]},
  { id: 'vpb-lady', name: 'VPBank Lady', bank: 'VPBank', annualFee: 'Theo hạng thẻ', bestFor: ['Mua sắm', 'Làm đẹp', 'Ăn uống'], affiliateUrl: getCardUrl('vpb-lady'), rewards: [
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311','5691'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Tập trung lifestyle/mua sắm/làm đẹp.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Có thể thay đổi theo tháng.' }
  ]},
  { id: 'vib-super-card', name: 'VIB Super Card', bank: 'VIB', annualFee: 'Theo gói chọn', bestFor: ['Tuỳ chọn ngành hoàn tiền', 'Online', 'Ăn uống'], affiliateUrl: getCardUrl('vib-super-card'), rewards: [
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 15, cap: 'Theo gói Super Card', conditions: 'User chọn ngành ưu đãi; cần kiểm tra ngành đã kích hoạt.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 10, cap: 'Theo gói Super Card', conditions: 'Phù hợp nếu đã chọn nhóm ăn uống.' }
  ]},
  { id: 'vib-cashback', name: 'VIB Cash Back', bank: 'VIB', annualFee: 'Theo chính sách VIB', bestFor: ['Hoàn tiền', 'Ăn uống', 'Siêu thị'], affiliateUrl: getCardUrl('vib-cashback'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 6, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền theo nhóm danh mục.' },
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 6, cap: 'Theo chính sách NH', conditions: 'Cần theo dõi hạn mức hoàn.' }
  ]},
  { id: 'tcb-visa-sig', name: 'Techcombank Visa Signature', bank: 'Techcombank', annualFee: 'Cao, miễn theo ĐK', bestFor: ['Du lịch', 'Lifestyle', 'Chi tiêu lớn'], affiliateUrl: getCardUrl('tcb-visa-sig'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Phù hợp khách chi tiêu cao/du lịch.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 2, cap: 'Không rõ', conditions: 'Kiểm tra lại kỳ ưu đãi.' }
  ]},
  { id: 'uob-one', name: 'UOB One', bank: 'UOB', annualFee: 'Có thể miễn theo ĐK', bestFor: ['Siêu thị', 'Ăn uống', 'Xăng xe'], affiliateUrl: getCardUrl('uob-one'), rewards: [
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Cần đạt mức chi tiêu tối thiểu.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Cần đạt mức chi tiêu tối thiểu.' },
    { category: 'Xăng xe', merchantHints: fuelHints, mcc: ['5541','5542'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng tại trạm xăng liên kết.' }
  ]},
  { id: 'uob-lady', name: 'UOB Lady', bank: 'UOB', annualFee: 'Theo chính sách UOB', bestFor: ['Mua sắm', 'Ăn uống', 'Du lịch'], affiliateUrl: getCardUrl('uob-lady'), rewards: [
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311','5691'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Tốt cho nhóm lifestyle/mua sắm.' },
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Ưu đãi tuỳ nhóm chi tiêu đã chọn.' }
  ]},
  { id: 'acb-visa-plat', name: 'ACB Visa Platinum', bank: 'ACB', annualFee: 'Miễn năm đầu', bestFor: ['Ăn uống', 'Mua sắm', 'Online'], affiliateUrl: getCardUrl('acb-visa-plat'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền theo chương trình từng kỳ.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311','5411'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng tại TTTM liên kết.' }
  ]},
  { id: 'hsbc-cashback', name: 'HSBC Visa Cash Back', bank: 'HSBC', annualFee: 'Theo chính sách HSBC', bestFor: ['Siêu thị', 'Ăn uống', 'Grab'], affiliateUrl: getCardUrl('hsbc-cashback'), rewards: [
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 8, cap: 'Theo chính sách NH', conditions: 'Tập trung hoàn tiền thiết yếu.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Kiểm tra hạn mức hoàn.' }
  ]},
  { id: 'citi-cashback', name: 'Citi Cash Back / UOB Cash Back', bank: 'UOB/Citi', annualFee: 'Theo chính sách UOB', bestFor: ['Xăng xe', 'Siêu thị', 'Ăn uống'], affiliateUrl: getCardUrl('citi-cashback'), rewards: [
    { category: 'Xăng xe', merchantHints: fuelHints, mcc: ['5541','5542'], rate: 8, cap: 'Theo chính sách NH', conditions: 'Cần kiểm tra chuyển đổi từ Citi sang UOB.' },
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Theo hạn mức tháng.' }
  ]},
  { id: 'sacombank-platinum', name: 'Sacombank Visa Platinum', bank: 'Sacombank', annualFee: 'Theo chính sách Sacombank', bestFor: ['Du lịch', 'Mua sắm', 'Ăn uống'], affiliateUrl: getCardUrl('sacombank-platinum'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Ưu đãi du lịch/sân bay tuỳ thời kỳ.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311','5691'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Kiểm tra chương trình hiện hành.' }
  ]},
  { id: 'mb-hi-collection', name: 'MB Hi Collection', bank: 'MB Bank', annualFee: 'Theo chính sách MB', bestFor: ['Online', 'Ăn uống', 'Mua sắm'], affiliateUrl: getCardUrl('mb-hi-collection'), rewards: [
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Ưu đãi theo collection đã chọn.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Cần kiểm tra điều kiện từng thẻ.' }
  ]},
  { id: 'tpbank-evo', name: 'TPBank EVO', bank: 'TPBank', annualFee: 'Theo chính sách TPBank', bestFor: ['Online', 'Trả góp', 'Mua sắm'], affiliateUrl: getCardUrl('tpbank-evo'), rewards: [
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Nổi bật cho user trẻ/online.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Kiểm tra kỳ ưu đãi.' }
  ]},
  // --- BỔ SUNG THẺ MỚI ---
  { id: 'vpb-mwg', name: 'VPBank MWG Mastercard', bank: 'VPBank', annualFee: 'Theo chính sách VPBank', bestFor: ['MWG', 'Điện máy', 'Mua sắm'], affiliateUrl: getCardUrl('vpb-mwg'), rewards: [
    { category: 'Mua sắm', merchantHints: ['thegioididong','dien may xanh','bach hoa xanh','mwg','an khang'], mcc: ['5311','5732'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Hoàn 10% hệ sinh thái MWG.' }
  ]},
  { id: 'vpb-shopee', name: 'VPBank S Rewards Mastercard', bank: 'VPBank', annualFee: 'Miễn năm đầu', bestFor: ['Shopee', 'Online'], affiliateUrl: getCardUrl('vpb-shopee'), rewards: [
    { category: 'Online', merchantHints: ['shopee','shopeefood','shopee pay'], mcc: ['5399','5964'], rate: 12, cap: 'Hoàn bằng Shopee xu', conditions: 'Hoàn 12% Shopee xu cho GD tại Shopee/ShopeeFood.' }
  ]},
  { id: 'vpb-gameon', name: 'VPBank GameON Mastercard', bank: 'VPBank', annualFee: 'Miễn phí', bestFor: ['Gaming', 'Giải trí'], affiliateUrl: getCardUrl('vpb-gameon'), rewards: [
    { category: 'Khác', merchantHints: ['game','steam','apple','google play','garena','riot'], mcc: ['5816','7993'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Tích điểm 10% chi tiêu giải trí số.' }
  ]},
  { id: 'vpb-diamond', name: 'VPBank Diamond World', bank: 'VPBank', annualFee: 'Miễn phí', bestFor: ['Hoàn tiền', 'Đa mục đích'], affiliateUrl: getCardUrl('vpb-diamond'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Hoàn tới 10%; dành cho KH Diamond.' }
  ]},
  { id: 'vpb-travel-miles', name: 'VPBank Visa Signature Travel Miles', bank: 'VPBank', annualFee: 'Miễn phí', bestFor: ['Du lịch', 'Dặm bay', 'Nước ngoài'], affiliateUrl: getCardUrl('vpb-travel-miles'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Tích dặm vượt trội; phí ngoại tệ 1%.' }
  ]},
  { id: 'vib-travel-elite', name: 'VIB Travel Elite', bank: 'VIB', annualFee: 'Theo chính sách VIB', bestFor: ['Du lịch', 'Phòng chờ sân bay'], affiliateUrl: getCardUrl('vib-travel-elite'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Free phòng chờ sân bay; tích dặm.' }
  ]},
  { id: 'vib-premier-precious', name: 'VIB Premier Boundless', bank: 'VIB', annualFee: 'Cao', bestFor: ['Hoàn tiền', 'Chi tiêu lớn'], affiliateUrl: getCardUrl('vib-premier-precious'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Tích điểm đổi voucher/tiền mặt.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Phù hợp chi tiêu lớn.' }
  ]},
  { id: 'tcb-visa-plat', name: 'Techcombank Visa Platinum', bank: 'Techcombank', annualFee: 'Miễn theo ĐK', bestFor: ['Ăn uống', 'Mua sắm', 'Online'], affiliateUrl: getCardUrl('tcb-visa-plat'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Tích điểm đổi quà.' },
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng cho GD online.' }
  ]},
  { id: 'shinhan-cashback', name: 'Shinhan Cash Back', bank: 'Shinhan', annualFee: 'Theo chính sách Shinhan', bestFor: ['Hoàn tiền', 'Ăn uống', 'Siêu thị'], affiliateUrl: getCardUrl('shinhan-cashback'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 5, cap: 'Tối đa 500k/tháng', conditions: 'Hoàn 5% ăn uống; cần chi tiêu tối thiểu.' },
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 5, cap: 'Tối đa 500k/tháng', conditions: 'Hoàn 5% siêu thị.' }
  ]},
  { id: 'shinhan-all-new', name: 'Shinhan All New', bank: 'Shinhan', annualFee: 'Miễn năm đầu', bestFor: ['Hoàn tiền', 'Online', 'Ăn uống'], affiliateUrl: getCardUrl('shinhan-all-new'), rewards: [
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền online shopping.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng theo kỳ.' }
  ]},
  { id: 'vietcombank-cashback', name: 'Vietcombank Cashback Plus', bank: 'Vietcombank', annualFee: 'Theo chính sách VCB', bestFor: ['Hoàn tiền', 'Ăn uống', 'Online'], affiliateUrl: getCardUrl('vietcombank-cashback'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 3, cap: 'Tối đa 300k/tháng', conditions: 'Hoàn 3% ăn uống/online.' },
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 3, cap: 'Tối đa 300k/tháng', conditions: 'Hoàn 3% mua sắm online.' }
  ]},
  { id: 'vietcombank-visa-plat', name: 'Vietcombank Visa Platinum', bank: 'Vietcombank', annualFee: 'Theo chính sách VCB', bestFor: ['Du lịch', 'Ăn uống', 'Chi tiêu lớn'], affiliateUrl: getCardUrl('vietcombank-visa-plat'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Tích điểm đổi dặm bay.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 2, cap: 'Theo chính sách NH', conditions: 'Áp dụng theo kỳ.' }
  ]},
  { id: 'bidv-precious', name: 'BIDV Precious', bank: 'BIDV', annualFee: 'Theo chính sách BIDV', bestFor: ['Hoàn tiền', 'Ăn uống', 'Mua sắm'], affiliateUrl: getCardUrl('bidv-precious'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền theo hạng thẻ.' },
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng tại đối tác.' }
  ]},
  { id: 'hdbank-visa-plat', name: 'HDBank Visa Platinum', bank: 'HDBank', annualFee: 'Theo chính sách HDBank', bestFor: ['Ăn uống', 'Du lịch', 'Siêu thị'], affiliateUrl: getCardUrl('hdbank-visa-plat'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền ăn uống.' },
    { category: 'Siêu thị', merchantHints: supermarketHints, mcc: ['5411'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Áp dụng tại siêu thị liên kết.' }
  ]},
  { id: 'ocb-visa-cashback', name: 'OCB Visa Cashback', bank: 'OCB', annualFee: 'Theo chính sách OCB', bestFor: ['Hoàn tiền', 'Ăn uống', 'Online'], affiliateUrl: getCardUrl('ocb-visa-cashback'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền theo nhóm.' },
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng GD online.' }
  ]},
  { id: 'sacombank-jcb', name: 'Sacombank JCB Ultimate', bank: 'Sacombank', annualFee: 'Theo chính sách Sacombank', bestFor: ['Ăn uống', 'Du lịch', 'Sân bay'], affiliateUrl: getCardUrl('sacombank-jcb'), rewards: [
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Free phòng chờ sân bay JCB.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Ưu đãi ăn uống đối tác JCB.' }
  ]},
  { id: 'mb-sakura', name: 'MB Sakura', bank: 'MB Bank', annualFee: 'Theo chính sách MB', bestFor: ['Mua sắm', 'Ăn uống', 'Làm đẹp'], affiliateUrl: getCardUrl('mb-sakura'), rewards: [
    { category: 'Mua sắm', merchantHints: shoppingHints, mcc: ['5311','5691'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Dành cho phái nữ; ưu đãi làm đẹp/mua sắm.' },
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng theo kỳ.' }
  ]},
  { id: 'eximbank-visa-plat', name: 'Eximbank Visa Platinum', bank: 'Eximbank', annualFee: 'Theo chính sách Eximbank', bestFor: ['Hoàn tiền', 'Ăn uống', 'Du lịch'], affiliateUrl: getCardUrl('eximbank-visa-plat'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 5, cap: 'Theo chính sách NH', conditions: 'Hoàn tiền ăn uống.' },
    { category: 'Du lịch', merchantHints: travelHints, mcc: ['3000','3500','4722'], rate: 3, cap: 'Theo chính sách NH', conditions: 'Áp dụng du lịch/sân bay.' }
  ]},
  { id: 'vpbank-zjcb', name: 'VPBank Z JCB', bank: 'VPBank', annualFee: 'Miễn phí', bestFor: ['Hoàn tiền', 'Trả góp', 'Giới trẻ'], affiliateUrl: getCardUrl('vpbank-zjcb'), rewards: [
    { category: 'Ăn uống', merchantHints: foodHints, mcc: ['5812','5813','5814'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Hoàn 10%; trả góp 0%; dành cho gen Z.' },
    { category: 'Online', merchantHints: onlineHints, mcc: ['5399','5964'], rate: 10, cap: 'Theo chính sách NH', conditions: 'Hoàn 10% online.' }
  ]}
]

const categories = ['Ăn uống', 'Siêu thị', 'Online', 'Du lịch', 'Xăng xe', 'Mua sắm', 'Ví điện tử', 'Khác']
const mccRows = [
  ['5812', 'Nhà hàng / quán ăn'], ['5813', 'Bar / bia / pub'], ['5814', 'Fast food / cafe'],
  ['5411', 'Siêu thị / tạp hoá'], ['5541', 'Trạm xăng'], ['4722', 'Du lịch / OTA'], ['5311', 'Department store']
]

function scoreCard(card: Card, query: string, category: string) {
  const q = query.toLowerCase(); let best: Reward | null = null
  const strictCategory = category !== 'Khác'
  for (const reward of card.rewards) {
    const categoryHit = strictCategory ? reward.category === category : true
    const merchantHit = !q || reward.merchantHints.some(h => q.includes(h) || h.includes(q))
    if (strictCategory && !categoryHit) continue
    if (!strictCategory && !merchantHit) continue
    if (!best || reward.rate > best.rate) best = reward
  }
  return best
}

function openWallet() {
  const ua = navigator.userAgent.toLowerCase()
  const isIOS = /iphone|ipad|ipod/.test(ua)
  const isAndroid = /android/.test(ua)

  if (isIOS) {
    window.location.href = 'shoebox://'
    setTimeout(() => alert('Nếu Apple Wallet không mở, hãy bấm nút nguồn 2 lần để chọn thẻ.'), 900)
    return
  }

  if (isAndroid) {
    window.location.href = 'intent://wallet/#Intent;package=com.google.android.apps.walletnfcrel;scheme=googlewallet;end'
    setTimeout(() => alert('Nếu Google Wallet không mở, hãy mở app Wallet thủ công rồi chọn thẻ được gợi ý.'), 900)
    return
  }

  alert('Thiết bị này không hỗ trợ mở Wallet trực tiếp. Hãy mở Apple Wallet / Google Wallet thủ công.')
}

async function shareText(text: string) {
  const url = window.location.href
  if (navigator.share) {
    try { await navigator.share({ title: 'Thẻ Tốt', text, url }); return } catch {}
  }
  const encodedText = encodeURIComponent(`${text} ${url}`)
  const encodedUrl = encodeURIComponent(url)
  const pick = window.confirm('OK: chia sẻ Facebook\nCancel: mở menu chia sẻ khác')
  if (pick) window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`, '_blank')
  else window.open(`https://zalo.me/share?u=${encodedUrl}`, '_blank')
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [merchant, setMerchant] = useState('')
  const [category, setCategory] = useState('Ăn uống')
  const [spend, setSpend] = useState('500000')
  const [scanning, setScanning] = useState(false)
  const [scanResult, setScanResult] = useState('')
  const [savedCards, setSavedCards] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('thetot.savedCards') || 'null') || ['VPBank StepUp'] } catch { return ['VPBank StepUp'] }
  })
  const [totalSaved, setTotalSaved] = useState(() => Number(localStorage.getItem('thetot.totalSaved') || 0))
  const shareSavings = async () => {
    const savingsText = totalSaved.toLocaleString('vi-VN') + 'đ'
    const shareAngles = [
      `Tháng này đỡ "ngu" hơn một tí, tiết kiệm được ${savingsText} nhờ check Thẻ Tốt trước khi quẹt!`,
      `Mới "gỡ" được phí thường niên tháng này 🎉 Tiết kiệm tổng cộng ${savingsText} bằng cách dùng đúng thẻ tín dụng!`,
      `Quét bill/store, Thẻ Tốt báo xài thẻ nào hoàn nhiều nhất. Tháng rồi "săn" được ${savingsText}!`,
      `Không mất tiền oan tại CGV, Haidilao... nhờ check Thẻ Tốt. Tháng này tiết kiệm ${savingsText}!`
    ]
    const angle = shareAngles[Math.floor(Math.random() * shareAngles.length)]
    await shareText(angle)
  }
  const [lastScan, setLastScan] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { localStorage.setItem('thetot.savedCards', JSON.stringify(savedCards)) }, [savedCards])
  useEffect(() => { localStorage.setItem('thetot.totalSaved', String(totalSaved)) }, [totalSaved])

  const allResults = useMemo(() => {
    const q = merchant || scanResult; const amount = Number(spend || 0)
    return cards.map(card => { const reward = scoreCard(card, q, category); const value = reward ? Math.round(amount * reward.rate / 100) : 0; return { card, reward, value } }).filter(x => x.reward).sort((a,b)=>b.value-a.value)
  }, [merchant, scanResult, category, spend])
  const results = useMemo(() => allResults.filter(x => savedCards.includes(x.card.name)), [allResults, savedCards])
  const best = results[0]
  const bestAffiliate = allResults.find(x => !savedCards.includes(x.card.name) && (!best || x.value > best.value))

  async function handlePhoto(file: File) {
    setScanning(true); setScanResult('')
    try {
      const base64 = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve((r.result as string).split(',')[1]); r.onerror = reject; r.readAsDataURL(file) })
      // Thay đổi: gọi backend vẫn giữ nguyên, nhưng server sẽ dùng Groq LLaVA hoặc model vision khác
      const res = await fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: base64 }) })
      const data = await res.json()
      if (data.merchant) { setMerchant(data.merchant); setScanResult(data.merchant); if (data.category && categories.includes(data.category)) setCategory(data.category) }
      else setScanResult('Không nhận diện được. Thử lại hoặc nhập tay.')
    } catch { setScanResult('Không nhận diện được. Thử lại hoặc nhập tay.') }
    finally { setScanning(false) }
  }

  if (screen !== 'home') return <SubScreen screen={screen} setScreen={setScreen} savedCards={savedCards} setSavedCards={setSavedCards} />

  return <main className="min-h-screen bg-slate-50 text-slate-950"><section className="mx-auto max-w-md px-4 pb-24 pt-6">
    <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">Thẻ Tốt</p><h1 className="text-2xl font-bold tracking-tight">Quẹt thẻ nào lợi nhất?</h1></div><div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200"><WalletCards className="h-6 w-6 text-emerald-600" /></div></div>
    <div className="rounded-[28px] bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-xl shadow-emerald-900/20">
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-emerald-50"><Sparkles className="h-4 w-4" />Chụp biển hiệu hoặc nhập tên cửa hàng</div>
      <button onClick={() => fileRef.current?.click()} disabled={scanning} className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/20 py-3.5 font-semibold text-white ring-1 ring-white/30 active:scale-[0.98] disabled:opacity-60">{scanning ? <><Loader2 className="h-5 w-5 animate-spin" /> Đang nhận diện...</> : <><Camera className="h-5 w-5" /> Chụp ảnh / Chọn ảnh cửa hàng</>}</button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handlePhoto(f) }} />
      <div className="mb-3 flex items-center gap-3"><div className="h-px flex-1 bg-white/20" /><span className="text-xs text-emerald-100">hoặc nhập tay</span><div className="h-px flex-1 bg-white/20" /></div>
      <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-3 ring-1 ring-white/20"><Store className="h-5 w-5 text-emerald-100" /><input value={merchant} onChange={e => setMerchant(e.target.value)} className="w-full bg-transparent text-white outline-none placeholder:text-emerald-100" placeholder="VD: Starbucks, Shopee, Hẻm Bia..." /></div>
      <div className="mt-3 grid grid-cols-2 gap-3"><div><label className="mb-2 block text-sm text-emerald-50">Danh mục</label><select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-2xl bg-white px-3 py-3 text-slate-900 outline-none">{categories.map(c => <option key={c}>{c}</option>)}</select></div><div><label className="mb-2 block text-sm text-emerald-50">Số tiền</label><input value={spend} onChange={e => setSpend(e.target.value.replace(/\D/g, ''))} inputMode="numeric" className="w-full rounded-2xl bg-white px-3 py-3 text-slate-900 outline-none" placeholder="500000" /></div></div>
    </div>
    {scanResult && !scanning && <div className="mt-3 flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"><span>📸 Nhận diện: <strong>{scanResult}</strong></span><button onClick={() => { setTotalSaved(totalSaved + (best?.value || 0)); setLastScan(scanResult); alert('Đã cộng ' + (best?.value || 0).toLocaleString('vi-VN') + 'đ vào ví tiết kiệm!') }} className="rounded-xl bg-emerald-600 px-3 py-1.5 font-bold text-white">Đã quẹt</button></div>}
    <div className="mt-6 grid grid-cols-4 gap-3">
      {categories.slice(0, 4).map(c => <button key={c} onClick={() => setCategory(c)} className={`rounded-2xl px-2 py-3 text-center text-xs font-semibold ${category === c ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 shadow-sm ring-1 ring-slate-200'}`}>{c}</button>)}
    </div>
    {totalSaved > 0 && <div className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white shadow-lg">
      <p className="text-sm opacity-90">Tổng tiết kiệm tháng này{lastScan ? ` • gần nhất: ${lastScan}` : ''}</p>
      <div className="mt-1 flex items-end justify-between">
        <p className="text-3xl font-black">{totalSaved.toLocaleString('vi-VN')}đ</p>
        <button onClick={shareSavings} className="rounded-xl bg-white/20 px-4 py-2 text-sm font-bold">Chia sẻ</button>
      </div>
    </div>}
    {best && <div className="mt-5 rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-emerald-600">Nên dùng trong thẻ của bạn</p><h2 className="mt-1 text-xl font-bold">{best.card.name}</h2><p className="mt-1 text-sm text-slate-500">{best.card.bank} • {best.reward?.category}</p></div><div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700"><CreditCard className="h-6 w-6" /></div></div><div className="mt-4 rounded-2xl bg-emerald-50 p-4"><p className="text-sm text-slate-600">Ước tính lợi ích</p><p className="mt-1 text-3xl font-black text-emerald-700">{best.value.toLocaleString('vi-VN')}đ</p><p className="mt-1 text-sm text-slate-500">Hoàn/ưu đãi khoảng {best.reward?.rate}% cho giao dịch này.</p></div><p className="mt-4 text-sm leading-6 text-slate-600">{best.reward?.conditions}</p><button onClick={openWallet} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 font-bold text-white active:scale-[0.98]"><CreditCard className="h-5 w-5" /> Mở Wallet để quẹt thẻ</button><p className="mt-2 text-center text-xs text-slate-400">App mở ví, bạn chọn đúng thẻ: {best.card.name}</p></div>}
    {!best && <div className="mt-5 rounded-[24px] bg-white p-5 text-center shadow-sm ring-1 ring-slate-200"><p className="font-semibold">Chưa có thẻ phù hợp trong “Thẻ của tôi”.</p><p className="mt-1 text-sm text-slate-500">Vào “Thẻ của tôi” để thêm thẻ bạn đang sở hữu.</p></div>}
    {bestAffiliate && <a href={bestAffiliate.card.affiliateUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-center font-bold text-white shadow-md">🎁 Thẻ tốt hơn: Xem {bestAffiliate.card.name} để tiết kiệm thêm ~{(bestAffiliate.value - (best?.value || 0)).toLocaleString('vi-VN')}đ</a>}
    <div className="mt-5 space-y-3">{results.slice(1).map(({ card, reward, value }) => <button key={card.id} onClick={() => alert(`${card.name}\n${reward?.category}: ${reward?.rate}%\n${reward?.conditions}`)} className="flex w-full items-center justify-between rounded-3xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 active:bg-slate-50"><div><p className="font-semibold">{card.name}</p><p className="text-sm text-slate-500">{reward?.rate}% • ~{value.toLocaleString('vi-VN')}đ</p></div><ArrowRight className="h-5 w-5 text-slate-400" /></button>)}</div>
    <div className="mt-6 grid grid-cols-2 gap-3">
      <Feature onClick={() => setScreen('mcc')} icon={<Search />} title="Tra MCC" sub="Kiểm tra ngành hàng" />
      <Feature onClick={() => setScreen('submit')} icon={<Plus />} title="Góp ưu đãi" sub="Cộng đồng cập nhật" />
      <Feature onClick={() => setScreen('reminder')} icon={<Bell />} title="Nhắc sao kê" sub="Không trễ hạn" />
      <Feature onClick={() => setScreen('cards')} icon={<BadgePercent />} title="Thẻ của tôi" sub="Không giới hạn" />
    </div>
    <div className="mt-6 rounded-2xl bg-white p-4 text-xs leading-5 text-slate-500 shadow-sm ring-1 ring-slate-200">
      <p><strong>Lưu ý:</strong> Thẻ Tốt chỉ gợi ý dựa trên dữ liệu hiện có. Ưu đãi/cap/điều kiện có thể thay đổi. Vui lòng kiểm tra nguồn chính thức từ ngân hàng trước khi giao dịch.</p>
      <button onClick={() => navigator.clipboard?.writeText('Mình muốn báo ưu đãi sai trên Thẻ Tốt: ').then(() => alert('Đã copy mẫu góp ý. Gửi lại cho team để sửa data nhé.'))} className="mt-3 font-bold text-emerald-700">Báo ưu đãi sai / góp ý data</button>
    </div>
  </section></main>
}

function Feature({ icon, title, sub, onClick }: { icon: React.ReactNode; title: string; sub: string; onClick: () => void }) {
  return <button onClick={onClick} className="rounded-3xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 active:scale-[0.98] active:bg-slate-50"> <div className="mb-3 h-5 w-5 text-emerald-600">{icon}</div><p className="font-semibold">{title}</p><p className="mt-1 text-xs text-slate-500">{sub}</p></button>
}

function SubScreen({ screen, setScreen, savedCards, setSavedCards }: { screen: Screen; setScreen: (s: Screen) => void; savedCards: string[]; setSavedCards: (v: string[]) => void }) {
  const [cardSearch, setCardSearch] = useState('')
  const title = screen === 'mcc' ? 'Tra MCC' : screen === 'submit' ? 'Góp ưu đãi' : screen === 'reminder' ? 'Nhắc sao kê' : 'Thẻ của tôi'
  const filteredCards = cards.filter(card => `${card.bank} ${card.name}`.toLowerCase().includes(cardSearch.toLowerCase()))
  const savedCardObjects = cards.filter(card => savedCards.includes(card.name))
  const savedPartnerDeals = partnerDeals.filter(deal => savedCardObjects.some(card => deal.cardIds.includes(card.id)))
  const toggleCard = (name: string) => setSavedCards(savedCards.includes(name) ? savedCards.filter(c => c !== name) : [...savedCards, name])

  return <main className="min-h-screen bg-slate-50 text-slate-950"><section className="mx-auto max-w-md px-4 pb-24 pt-6">
    <button onClick={() => setScreen('home')} className="mb-5 flex items-center gap-2 text-emerald-700"><ArrowLeft className="h-5 w-5" /> Quay lại</button>
    <h1 className="mb-5 text-2xl font-bold">{title}</h1>
    {screen === 'mcc' && <div className="space-y-3">{mccRows.map(([code, name]) => <div key={code} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><p className="font-bold text-emerald-700">MCC {code}</p><p className="text-slate-600">{name}</p></div>)}</div>}
    {screen === 'submit' && <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><input className="mb-3 w-full rounded-2xl bg-slate-100 px-4 py-3 outline-none" placeholder="Tên thẻ / ngân hàng" /><input className="mb-3 w-full rounded-2xl bg-slate-100 px-4 py-3 outline-none" placeholder="Ưu đãi, VD: 8% ăn uống" /><button onClick={() => alert('Đã ghi nhận demo. Bản thật sẽ gửi vào DB duyệt.')} className="w-full rounded-2xl bg-emerald-600 py-3 font-semibold text-white">Gửi đóng góp</button></div>}
    {screen === 'reminder' && <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><input type="date" className="mb-3 w-full rounded-2xl bg-slate-100 px-4 py-3 outline-none" /><input className="mb-3 w-full rounded-2xl bg-slate-100 px-4 py-3 outline-none" placeholder="Tên thẻ" /><button onClick={() => alert('Đã tạo nhắc sao kê demo.')} className="w-full rounded-2xl bg-emerald-600 py-3 font-semibold text-white">Tạo nhắc</button></div>}
    {screen === 'cards' && <div className="space-y-4">
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <p className="mb-3 font-semibold">Thẻ đã lưu</p>
        {savedCards.length ? savedCards.map(c => <p key={c} className="text-slate-600">• {c}</p>) : <p className="text-sm text-slate-500">Chưa thêm thẻ nào.</p>}
      </div>
      {savedPartnerDeals.length > 0 && <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <p className="mb-3 font-semibold">Ưu đãi partner theo thẻ của bạn</p>
        <div className="space-y-3">
          {savedPartnerDeals.map(deal => <div key={deal.id} className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-100">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-amber-900">{deal.merchant}</p>
              <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-amber-700">{deal.sourceType === 'official' ? 'Official' : 'Community'}</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-800">{deal.benefit}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{deal.conditions}</p>
          </div>)}
        </div>
      </div>}
      <input value={cardSearch} onChange={e => setCardSearch(e.target.value)} className="w-full rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200 outline-none" placeholder="Tìm ngân hàng hoặc tên thẻ..." />
      <div className="space-y-3">
        {filteredCards.map(card => {
          const added = savedCards.includes(card.name)
          return <button key={card.id} onClick={() => toggleCard(card.name)} className="flex w-full items-center justify-between rounded-3xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 active:bg-slate-50">
            <div>
              <p className="font-semibold">{card.name}</p>
              <p className="text-sm text-slate-500">{card.bank} • {card.bestFor.join(', ')}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${added ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{added ? 'Đã thêm' : '+ Thêm'}</span>
          </button>
        })}
      </div>
    </div>}
  </section></main>
}
