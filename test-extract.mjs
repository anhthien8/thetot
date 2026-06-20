async function testExtract() {
  try {
    const rawText = `Hoàn tiền 10% chi tiêu Shopee cho Thẻ tín dụng VPBank Super Shopee Platinum
Tích Shopee Xu 10% cho giao dịch tại Shopee và ShopeeFood.
E voucher 300,000 VND quà chào mừng cho KH mới.
Tặng gói ShopeeVIP hiệu lực 12 tháng khi mở và kích hoạt thẻ.
Miễn phí Phí thường niên năm đầu.`;

    const res = await fetch('http://localhost:3456/api/admin/extract-rewards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cardName: 'VPBank Super Shopee Platinum',
        bankName: 'VPBank',
        rawText
      })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}
testExtract();
