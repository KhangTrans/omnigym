export interface CoachReview {
  user: string;
  rating: number;
  comment: string;
}

export interface Coach {
  name: string;
  role: string;
  rating: string;
  reviewsCount: number;
  exp: string;
  avatarBg: string;
  avatarInitials: string;
  description: string;
  certs: string[];
  specs: string[];
  ratingBreakdown: Record<string, number>;
  reviewsList: CoachReview[];
}

export interface Facility {
  name: string;
  type: string;
  desc: string;
  image: string;
}

export interface BranchReview {
  user: string;
  rating: number;
  comment: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  status: string;
  isOpen: boolean;
  distance: string;
  rating: string;
  reviewCount: number;
  description: string;
  amenities: string[];
  tag: string;
  ratingBreakdown: Record<string, number>;
  coaches: Coach[];
  facilities: Facility[];
  reviews: BranchReview[];
}

export const BRANCHES_DATA: Branch[] = [
  {
    id: "b1",
    name: "OmniGym - Quận 1 (Flagship)",
    address: "85 Lê Lợi, Phường Bến Thành, Quận 1, TP. HCM",
    lat: 10.7725,
    lng: 106.6980,
    phone: "1900 1234 (Ext 1)",
    hours: "06:00 - 22:00",
    status: "Đang mở cửa",
    isOpen: true,
    distance: "1.2 km",
    rating: "4.9",
    reviewCount: 340,
    description: "OmniGym Quận 1 là chi nhánh Flagship hàng đầu của chúng tôi, sở hữu không gian tập luyện rộng hơn 2000m² với các máy tập Technogym nhập khẩu trực tiếp từ Ý. Nơi đây quy tụ trang thiết bị tiên tiến cùng khu trị liệu xông hơi sang trọng bậc nhất.",
    amenities: ["Phòng tắm xông hơi", "Khăn tập miễn phí", "Protein Bar", "Chỗ đậu xe ô tô"],
    tag: "flagship",
    ratingBreakdown: { r5: 85, r4: 10, r3: 4, r2: 1, r1: 0 },
    coaches: [
      {
        name: "Coach Minh Tú",
        role: "MASTER PT • TĂNG CƠ",
        rating: "4.9",
        reviewsCount: 120,
        exp: "8 năm kinh nghiệm",
        avatarBg: "from-amber-500/20 to-orange-600/30",
        avatarInitials: "MT",
        description: "Chuyên gia thiết kế giáo án tăng cơ, phục hồi chuyển động khớp và lập chế độ dinh dưỡng thể hình nâng cao. Anh đã giúp hơn 500 học viên thay đổi thể hình thành công.",
        certs: ["NASM Certified Personal Trainer", "IFBB Bodybuilding Coach", "Chuyên gia Dinh dưỡng Thể hình"],
        specs: ["Tăng cơ", "Phục hồi", "Dinh dưỡng"],
        ratingBreakdown: { r5: 90, r4: 7, r3: 2 },
        reviewsList: [
          { user: "Lê Minh Quân", rating: 5, comment: "Coach Tú kèm rất sát, sửa tư thế squat rất chi tiết và có tâm. Buổi tập lúc nào cũng chất lượng." },
          { user: "Hồng Hạnh", rating: 5, comment: "Nhờ giáo án tăng cơ của anh Tú mà mình đã đạt được cân nặng mục tiêu sau 3 tháng." }
        ]
      },
      {
        name: "Coach Quốc Bảo",
        role: "SENIOR • GIẢM MỠ",
        rating: "4.8",
        reviewsCount: 156,
        exp: "10 năm kinh nghiệm",
        avatarBg: "from-blue-500/20 to-cyan-600/30",
        avatarInitials: "QB",
        description: "Chuyên gia giảm béo cấp tốc thông qua các giáo án cường độ cao HIIT/Tabata, cải thiện sức bền tim mạch và thiết kế thói quen sinh hoạt lành mạnh.",
        certs: ["ACE Certified Health Coach", "HIIT Performance Trainer", "Trọng tài thể hình quốc gia"],
        specs: ["Giảm mỡ", "HIIT", "Tabata"],
        ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
        reviewsList: [
          { user: "Đức Trung", rating: 5, comment: "Giáo án HIIT của Bảo đốt mỡ khủng khiếp, mệt nhưng hiệu quả giảm cân rất rõ rệt." },
          { user: "Thanh Tùng", rating: 5, comment: "Bảo rất chuyên nghiệp, đúng giờ và nghiêm khắc trong tập luyện. Khuyên các bạn nên chọn Bảo." }
        ]
      }
    ],
    facilities: [
      { name: "Phòng tắm & Xông hơi đá muối", type: "Tiện ích", desc: "Không gian xông hơi thư giãn chuẩn spa 5 sao sau tập luyện.", image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&auto=format&fit=crop&q=80" },
      { name: "Quầy Bar Protein & Juice", type: "Tiện ích", desc: "Đồ uống whey protein và nước ép dinh dưỡng phục hồi cơ.", image: "https://images.unsplash.com/photo-1579613832125-5d34a13fe2a1?w=400&auto=format&fit=crop&q=80" },
      { name: "Dàn Tạ Đôi Technogym (Ý)", type: "Thiết bị", desc: "Tạ đơn cao cấp từ 2kg đến 50kg, thép không gỉ bọc cao su.", image: "https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&auto=format&fit=crop&q=80" },
      { name: "Máy Chạy Bộ Cardio Pro", type: "Thiết bị", desc: "Màn hình giải trí thông minh, cảm biến nhịp tim tự động.", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Lê Minh Quân", rating: 5, comment: "Phòng gym cực kỳ xịn, máy móc thiết bị Technogym hiện đại, sạch sẽ. PT Minh Tú hỗ trợ siêu nhiệt tình!" },
      { user: "Nguyễn Lan", rating: 5, comment: "Thích nhất khu xông hơi hơi đá nóng sau giờ tập. Dịch vụ chuẩn 5 sao rất chuyên nghiệp." },
      { user: "Hoàng Hải", rating: 4, comment: "Địa điểm trung tâm Quận 1 dễ di chuyển, tuy nhiên hơi đông vào khung giờ cao điểm 18:00." }
    ]
  },
  {
    id: "b2",
    name: "OmniGym - Quận 7 (Elite)",
    address: "Tầng 4, Crescent Mall, Quận 7, TP. HCM",
    lat: 10.7188,
    lng: 106.7198,
    phone: "1900 1234 (Ext 2)",
    hours: "06:00 - 22:00",
    status: "Đang mở cửa",
    isOpen: true,
    distance: "5.8 km",
    rating: "4.8",
    reviewCount: 210,
    description: "Chi nhánh Elite Quận 7 tọa lạc tại trung tâm Crescent Mall sầm uất. Phòng tập nổi bật với hồ bơi bốn mùa nước ấm trong nhà, khu Cardio hướng trực tiếp ra hồ Bán Nguyệt, đem lại trải nghiệm tập luyện đẳng cấp tuyệt đối.",
    amenities: ["Hồ bơi bốn mùa", "Khu tập Cardio biệt lập", "InBody Test miễn phí"],
    tag: "elite",
    ratingBreakdown: { r5: 80, r4: 15, r3: 3, r2: 2, r1: 0 },
    coaches: [
      {
        name: "Coach Lan Anh",
        role: "WELLNESS • YOGA",
        rating: "5.0",
        reviewsCount: 88,
        exp: "6 năm kinh nghiệm",
        avatarBg: "from-pink-500/20 to-rose-600/30",
        avatarInitials: "LA",
        description: "Huấn luyện viên Yoga Hatha & Vinyasa quốc tế. Tập trung cải thiện độ dẻo dai toàn thân, điều hòa hơi thở và giải tỏa căng thẳng tâm trí.",
        certs: ["RYT-500 Yoga Alliance", "Pilates Master Trainer", "Trị liệu tâm lý hành vi"],
        specs: ["Yoga", "Dẻo dai", "Thiền"],
        ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
        reviewsList: [
          { user: "Bích Phượng", rating: 5, comment: "Cô Lan Anh dạy Yoga nhẹ nhàng, dễ chịu, giải tỏa căng thẳng sau giờ làm việc rất tốt." },
          { user: "Mai Vy", rating: 5, comment: "Lớp Pilates sửa dáng của cô siêu thích, mình tập 2 tháng thấy hết đau lưng hẳn." }
        ]
      },
      {
        name: "Coach Quốc Bảo",
        role: "SENIOR • GIẢM MỠ",
        rating: "4.8",
        reviewsCount: 156,
        exp: "10 năm kinh nghiệm",
        avatarBg: "from-blue-500/20 to-cyan-600/30",
        avatarInitials: "QB",
        description: "Chuyên gia giảm béo cấp tốc thông qua các giáo án cường độ cao HIIT/Tabata, cải thiện sức bền tim mạch và thiết kế thói quen sinh hoạt lành mạnh.",
        certs: ["ACE Certified Health Coach", "HIIT Performance Trainer", "Trọng tài thể hình quốc gia"],
        specs: ["Giảm mỡ", "HIIT", "Tabata"],
        ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
        reviewsList: [
          { user: "Đức Trung", rating: 5, comment: "Giáo án HIIT của Bảo đốt mỡ khủng khiếp, mệt nhưng hiệu quả giảm cân rất rõ rệt." },
          { user: "Thanh Tùng", rating: 5, comment: "Bảo rất chuyên nghiệp, đúng giờ và nghiêm khắc trong tập luyện. Khuyên các bạn nên chọn Bảo." }
        ]
      }
    ],
    facilities: [
      { name: "Bể bơi bốn mùa nước ấm", type: "Tiện ích", desc: "Hồ bơi trong nhà hiện đại duy trì nhiệt độ 28-30 độ C.", image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=400&auto=format&fit=crop&q=80" },
      { name: "InBody Test & Tư vấn Free", type: "Tiện ích", desc: "Đo chỉ số cơ, mỡ, nước cơ thể hàng tháng cùng HLV.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" },
      { name: "Khung Gánh Đùi Power Rack", type: "Thiết bị", desc: "Dành cho tập luyện thân dưới cường độ cao an toàn tuyệt đối.", image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400&auto=format&fit=crop&q=80" },
      { name: "Máy tập đùi ép ngang Leg Press", type: "Thiết bị", desc: "Tác động sâu vào các nhóm cơ đùi trước và cơ mông.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Minh Thu", rating: 5, comment: "Bể bơi bốn mùa nước ấm rất thích. Khu Cardio rộng rãi, view nhìn thẳng ra hồ Bán Nguyệt siêu đẹp." },
      { user: "Khánh Duy", rating: 5, comment: "Đo chỉ số InBody test miễn phí hàng tháng để theo dõi cơ mỡ rất tiện lợi. Nhân viên hướng dẫn nhiệt tình." }
    ]
  },
  {
    id: "b3",
    name: "OmniGym - Thảo Điền (Wellness)",
    address: "24 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
    lat: 10.8037,
    lng: 106.7368,
    phone: "1900 1234 (Ext 3)",
    hours: "06:00 - 22:00",
    status: "Sắp đóng (22:00)",
    isOpen: false,
    distance: "8.4 km",
    rating: "4.7",
    reviewCount: 150,
    description: "OmniGym Thảo Điền được thiết kế theo mô hình Wellness mang cảm hứng xanh ngập tràn. Nơi đây tối ưu hóa cho các hoạt động phục hồi cơ thể, tập luyện Yoga ngoài trời giúp bạn tái tạo năng lượng thể chất lẫn tâm trí.",
    amenities: ["Khu tập Yoga ngoài trời", "Trị liệu & Phục hồi cơ", "Nước uống thảo mộc"],
    tag: "wellness",
    ratingBreakdown: { r5: 75, r4: 18, r3: 5, r2: 2, r1: 0 },
    coaches: [
      {
        name: "Coach Lan Anh",
        role: "WELLNESS • YOGA",
        rating: "5.0",
        reviewsCount: 88,
        exp: "6 năm kinh nghiệm",
        avatarBg: "from-pink-500/20 to-rose-600/30",
        avatarInitials: "LA",
        description: "Huấn luyện viên Yoga Hatha & Vinyasa quốc tế. Tập trung cải thiện độ dẻo dai toàn thân, điều hòa hơi thở và giải tỏa căng thẳng tâm trí.",
        certs: ["RYT-500 Yoga Alliance", "Pilates Master Trainer", "Trị liệu tâm lý hành vi"],
        specs: ["Yoga", "Dẻo dai", "Thiền"],
        ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
        reviewsList: [
          { user: "Bích Phượng", rating: 5, comment: "Cô Lan Anh dạy Yoga nhẹ nhàng, dễ chịu, giải tỏa căng thẳng sau giờ làm việc rất tốt." },
          { user: "Mai Vy", rating: 5, comment: "Lớp Pilates sửa dáng của cô siêu thích, mình tập 2 tháng thấy hết đau lưng hẳn." }
        ]
      }
    ],
    facilities: [
      { name: "Khu tập Yoga & Thiền ngoài trời", type: "Tiện ích", desc: "Không gian thoáng mát, xanh rì nhiều cây cối hòa mình thiên nhiên.", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&auto=format&fit=crop&q=80" },
      { name: "Nước uống thảo mộc Detox", type: "Tiện ích", desc: "Thanh lọc cơ thể, bù điện giải tự nhiên sau buổi tập mệt mỏi.", image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&auto=format&fit=crop&q=80" },
      { name: "Máy Pilates Reformer", type: "Thiết bị", desc: "Hỗ trợ kéo giãn cột sống, cân chỉnh cơ cốt lõi chuyên biệt.", image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400&auto=format&fit=crop&q=80" },
      { name: "Thảm tập định tuyến cao su Liforme", type: "Thiết bị", desc: "Độ bám hoàn hảo, giúp định hình tư thế chuẩn xác.", image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Thảo Nguyên", rating: 5, comment: "Không khí tập luyện xanh mát, nhiều cây cối, mang lại cảm giác dễ chịu. Lớp Yoga ngoài trời của PT dạy rất hay." },
      { user: "Quốc Huy", rating: 4, comment: "Rất phù hợp cho ai thích nghỉ dưỡng kết hợp tập phục hồi cơ bắp chuyên sâu." }
    ]
  }
];

export function getBranchById(id: string): Branch | undefined {
  return BRANCHES_DATA.find((b) => b.id === id);
}
