/**
 * Danh sách 34 tỉnh, thành phố chuẩn hóa của Việt Nam
 * Được sử dụng dùng chung cho toàn bộ hệ thống OmniGym (Khách hàng, Nhân viên, HLV, Quản lý)
 */
export const VIETNAM_PROVINCES = [
  "Thành phố Hà Nội",
  "Tỉnh Cao Bằng",
  "Tỉnh Tuyên Quang",
  "Tỉnh Điện Biên",
  "Tỉnh Lai Châu",
  "Tỉnh Sơn La",
  "Tỉnh Lào Cai",
  "Tỉnh Thái Nguyên",
  "Tỉnh Lạng Sơn",
  "Tỉnh Quảng Ninh",
  "Tỉnh Bắc Ninh",
  "Tỉnh Phú Thọ",
  "Thành phố Hải Phòng",
  "Tỉnh Hưng Yên",
  "Tỉnh Ninh Bình",
  "Tỉnh Thanh Hóa",
  "Tỉnh Nghệ An",
  "Tỉnh Hà Tĩnh",
  "Tỉnh Quảng Trị",
  "Thành phố Huế",
  "Thành phố Đà Nẵng",
  "Tỉnh Quảng Ngãi",
  "Tỉnh Gia Lai",
  "Tỉnh Khánh Hòa",
  "Tỉnh Đắk Lắk",
  "Tỉnh Lâm Đồng",
  "Tỉnh Đồng Nai",
  "Thành phố Hồ Chí Minh",
  "Tỉnh Tây Ninh",
  "Tỉnh Đồng Tháp",
  "Tỉnh Vĩnh Long",
  "Tỉnh An Giang",
  "Thành phố Cần Thơ",
  "Tỉnh Cà Mau",
] as const;

export type VietnamProvince = (typeof VIETNAM_PROVINCES)[number];

/**
 * Kiểm tra xem một chuỗi có thuộc danh mục tỉnh thành hợp lệ hay không
 */
export function isValidProvince(province: string): province is VietnamProvince {
  return (VIETNAM_PROVINCES as readonly string[]).includes(province);
}

/**
 * Danh sách dạng option cho các thư viện select / combobox
 */
export const PROVINCE_OPTIONS = VIETNAM_PROVINCES.map((p) => ({
  value: p,
  label: p,
}));
