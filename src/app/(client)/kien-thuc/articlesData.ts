import { slugify } from "@/lib/utils";

export interface Article {
  id: string;
  category: string;
  categoryColor: string;
  date: string;
  title: string;
  author: string;
  authorAvatar: string;
  avatarBg: string;
  readTime: string;
  type: string;
  slug: string;
  content: string[];
}


export const latestArticles: Article[] = [
  {
    id: "featured-1",
    category: "DINH DƯỠNG",
    categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    date: "Hôm nay",
    title: "Top 5 thực phẩm giúp phục hồi cơ bắp thần tốc sau tập",
    author: "Coach Minh Tú",
    authorAvatar: "MT",
    avatarBg: "from-emerald-500 to-teal-500",
    readTime: "8 phút",
    type: "nutrition",
    slug: "top-5-thuc-pham-giup-phuc-hoi-co-bap-than-toc-sau-tap",
    content: [
      "Dinh dưỡng sau tập đóng vai trò quyết định đến 70% kết quả tăng cơ giảm mỡ của bạn. Khi tập luyện nặng, các sợi cơ sẽ bị rách siêu vi (micro-tears) và lượng glycogen tích trữ cạn kiệt.",
      "Dưới đây là 5 thực phẩm vàng giúp bù đắp năng lượng và tái tạo tế bào cơ bắp nhanh nhất:",
      "1. Whey Protein: Cung cấp nguồn amino acid tinh khiết hấp thu siêu nhanh, kích hoạt quá trình tổng hợp protein (muscle protein synthesis) tức thì.",
      "2. Chuối tiêu chín: Chứa carbohydrate hấp thu nhanh giúp nạp lại lượng Glycogen thiếu hụt, đồng thời bổ sung Kali phòng ngừa co thắt và chuột rút cơ.",
      "3. Trứng gà toàn phần: Lòng đỏ trứng giàu cholesterol tốt, Vitamin D và chất béo bão hòa giúp thúc đẩy tổng hợp hormone testosterone tự nhiên cực kỳ có lợi cho cơ bắp.",
      "4. Ức gà kết hợp Khoai lang: Sự kết hợp kinh điển của giới thể hình giữa carbohydrate phức hợp hấp thu chậm và nguồn protein nạc dồi dào.",
      "5. Quả việt quất: Chứa hàm lượng chất chống oxy hóa anthocyanin cực cao giúp giảm mức độ viêm nhiễm, giảm các cơn đau nhức cơ sau tập (DOMS) hiệu quả."
    ]
  },
  {
    id: "art-1",
    category: "TẬP LUYỆN",
    categoryColor: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
    date: "12 TH05",
    title: "Lịch tập Push–Pull–Leg cho người bận rộn",
    author: "PT. Hoàng Nam",
    authorAvatar: "HN",
    avatarBg: "from-blue-500 to-indigo-500",
    readTime: "12 phút",
    type: "workout",
    slug: "lich-tap-push-pull-leg-cho-nguoi-ban-ron",
    content: [
      "Lịch tập PPL (Đẩy - Kéo - Chân) là phương án phân chia nhóm cơ tối ưu nhất để cân bằng phục hồi giữa các nhóm cơ đối kháng.",
      "Lịch tập dưới đây được rút gọn chỉ còn 3 buổi/tuần, mỗi buổi kéo dài từ 45-60 phút lý tưởng cho người đi làm bận rộn:",
      "• Buổi 1 (Push - Đẩy): Tập trung các nhóm cơ Ngực, Vai và Tay sau. Bài tập chủ đạo: Bench Press, Overhead Press, Dumbbell Tricep Extension.",
      "• Buổi 2 (Pull - Kéo): Tập trung các nhóm cơ Lưng, Xô và Tay trước. Bài tập chủ đạo: Lat Pulldown, Barbell Row, Bicep Hammer Curl.",
      "• Buổi 3 (Legs - Chân/Mông): Tập trung Đùi trước, Đùi sau và Bắp chân. Bài tập chủ đạo: Barbell Back Squat, Romanian Deadlift, Standing Calf Raise.",
      "Lưu ý: Hãy ưu tiên chất lượng bài tập (Intensity) thay vì thể tích bài tập (Volume) để đạt hiệu quả kích thích cơ bắp tối ưu trong thời gian ngắn."
    ]
  },
  {
    id: "art-2",
    category: "TÂM LÝ",
    categoryColor: "text-purple-400 border-purple-500/20 bg-purple-500/5",
    date: "10 TH05",
    title: "Cách duy trì động lực tập luyện mỗi ngày",
    author: "Coach Lan Anh",
    authorAvatar: "LA",
    avatarBg: "from-pink-500 to-rose-500",
    readTime: "10 phút",
    type: "mindset",
    slug: "cach-duy-tri-dong-luc-tap-luyen-moi-ngay",
    content: [
      "Động lực (Motivation) chỉ là chất xúc tác để bạn bắt đầu, nhưng sự Kỷ luật (Discipline) mới chính là chìa khóa đưa bạn đi xa trên hành trình thể chất.",
      "Để không bỏ cuộc giữa chừng, bạn có thể áp dụng các mẹo tâm lý học sau:",
      "• Áp dụng nguyên tắc 5 phút: Khi lười biếng, hãy tự nhủ chỉ mặc đồ tập và di chuyển tới phòng gym. Tập nhẹ 5 phút, nếu vẫn thấy mệt bạn có thể ra về. Thực tế, 90% bạn sẽ tiếp tục tập hết buổi.",
      "• Đặt mục tiêu nhỏ (Micro-goals): Thay vì đặt mục tiêu giảm ngay 10kg, hãy chia nhỏ thành việc hoàn thành tốt 3 buổi tập trong tuần này.",
      "• Ghi chép nhật ký tạ: Việc nhìn thấy các mức tạ của mình tăng tiến (progressive overload) qua từng tuần là nguồn động lực tự nhiên cực kỳ mạnh mẽ."
    ]
  },
  {
    id: "art-3",
    category: "DINH DƯỠNG",
    categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    date: "08 TH05",
    title: "Sự thật về Whey Protein và Creatine",
    author: "PT. Quốc Bảo",
    authorAvatar: "QB",
    avatarBg: "from-emerald-500 to-teal-500",
    readTime: "5 phút",
    type: "nutrition",
    slug: "su-that-ve-whey-protein-va-creatine",
    content: [
      "Rất nhiều bạn mới gia nhập bộ môn thể hình thường thần thánh hóa whey protein hoặc ngược lại, lo sợ các tác dụng phụ của creatine. Dưới đây là góc nhìn khoa học thực tế:",
      "1. Whey Protein không phải là thuốc tăng cơ thần kỳ: Whey bản chất chỉ là đạm sữa tách béo, giúp bạn bổ sung đạm nhanh và tiện lợi. Nó không có khả năng thay thế đạm tự nhiên từ thịt, cá, trứng.",
      "2. Creatine giúp tăng sức mạnh bộc phát: Creatine tăng tích trữ phân tử năng lượng ATP giúp cơ bắp có thêm lực bộc phát trong các hiệp tập nặng. Nó vô hại nếu bạn uống đủ nước mỗi ngày (khoảng 3 lít).",
      "3. Sử dụng đúng liều lượng không gây hại thận: Ở những người có chức năng gan thận bình thường, việc nạp 2-3 scoop whey và 5g creatine hàng ngày hoàn toàn không ảnh hưởng tiêu cực đến sức khỏe."
    ]
  }
];
