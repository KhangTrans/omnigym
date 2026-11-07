/**
 * Bảng ánh xạ mã ngân hàng (tên ngân hàng / tên viết tắt) sang mã BIN quốc gia (6 chữ số)
 * theo danh mục Napas 24/7 và VietQR công khai (https://api.vietqr.io/v2/banks)
 */
export const BANK_BIN_MAP: Record<string, string> = {
  // Ngân hàng quốc doanh & TMCP hàng đầu
  VCB: "970436",
  VIETCOMBANK: "970436",
  TCB: "970407",
  TECHCOMBANK: "970407",
  MB: "970422",
  MBBANK: "970422",
  BIDV: "970418",
  CTG: "970415",
  VIETINBANK: "970415",
  VPB: "970432",
  VPBANK: "970432",
  ACB: "970416",
  TPB: "970423",
  TPBANK: "970423",
  STB: "970403",
  SACOMBANK: "970403",
  HDB: "970437",
  HDBANK: "970437",
  SHB: "970443",
  VIB: "970441",
  MSB: "970426",
  OCB: "970448",
  SCB: "970429",
  SEABANK: "970440",
  LPBANK: "970449",
  LIENVIETPOSTBANK: "970449",
  BACABANK: "970409",
  NAMABANK: "970428",
  VIETABANK: "970427",
  NCB: "970419",
  BVB: "970438",
  BAOVIETBANK: "970438",
  ABBANK: "970425",
  SAIGONBANK: "970400",
  PGBANK: "970430",
  PVCOMBANK: "970412",
  KIENLONGBANK: "970452",
  VIETBANK: "970433",
  GPBANK: "970408",
  OCEANBANK: "970414",
  AGRIBANK: "970405",
  VBA: "970405",
};

/**
 * Tìm mã BIN ngân hàng từ tên ngân hàng hoặc ký hiệu viết tắt
 */
export function resolveBankBin(bankNameOrCode: string): string {
  if (!bankNameOrCode) return "970436"; // Mặc định Vietcombank nếu không rõ
  const normalized = bankNameOrCode.toUpperCase().replace(/[^A-Z0-9]/g, "");

  // Khớp chính xác trước
  if (BANK_BIN_MAP[normalized]) {
    return BANK_BIN_MAP[normalized];
  }

  // Khớp theo từ khóa chứa trong tên
  for (const [key, bin] of Object.entries(BANK_BIN_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return bin;
    }
  }

  // Trường hợp không tìm thấy BIN chuẩn, fallback về mã định danh trực tiếp hoặc VCB
  return "970436";
}

export interface VietQrParams {
  bankNameOrCode: string;
  accountNumber: string;
  amount: number;
  memo: string;
  accountHolder?: string;
}

/**
 * Sinh đường dẫn ảnh VietQR động chuẩn NAPAS 24/7 theo quy chuẩn Quick Link API của VietQR
 * Cú pháp: https://img.vietqr.io/image/<BANK_BIN>-<STK>-compact2.png?amount=<AMOUNT>&addInfo=<MEMO>&accountName=<NAME>
 */
export function generateVietQrUrl({
  bankNameOrCode,
  accountNumber,
  amount,
  memo,
  accountHolder,
}: VietQrParams): string {
  const bankBin = resolveBankBin(bankNameOrCode);
  const cleanAccount = accountNumber.replace(/\s+/g, "");
  const cleanAmount = Math.max(0, Math.round(amount));
  const encodedMemo = encodeURIComponent(memo.trim());
  const encodedName = accountHolder ? encodeURIComponent(accountHolder.trim()) : "";

  let url = `https://img.vietqr.io/image/${bankBin}-${cleanAccount}-compact2.png?amount=${cleanAmount}&addInfo=${encodedMemo}`;
  if (encodedName) {
    url += `&accountName=${encodedName}`;
  }
  return url;
}
