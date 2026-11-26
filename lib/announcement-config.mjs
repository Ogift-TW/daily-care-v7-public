export const DEFAULT_ANNOUNCEMENT = Object.freeze({
  text: '靈芝漱口水雙瓶組　300 mL × 2・活動價 NT$760',
  mobileFontSize: 15,
  desktopFontSize: 18,
  enabled: true,
  version: 0,
  updatedAt: null,
});

export function validateAnnouncement(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return '公告格式不正確。';
  if (typeof input.text !== 'string' || !input.text.trim() || [...input.text.trim()].length > 500)
    return '請輸入 1～500 字的公告文字。';
  for (const field of ['mobileFontSize', 'desktopFontSize']) {
    if (!Number.isInteger(input[field]) || input[field] < 11 || input[field] > 32)
      return '字級請輸入 11～32 之間的整數。';
  }
  if (typeof input.enabled !== 'boolean') return '請選擇是否顯示跑馬燈。';
  if (!Number.isSafeInteger(input.version) || input.version < 0) return '公告版本不正確，請重新載入。';
  return null;
}
