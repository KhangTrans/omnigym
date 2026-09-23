"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  Star,
  Sparkles,
  ShieldCheck,
  Dumbbell,
  Flame,
  HeartPulse,
  Award,
  Users,
  Calendar,
  ChevronRight,
  CheckCircle2,
  Info,
  Car,
  Wifi,
  Coffee,
  Lock,
  ArrowRight,
  Navigation,
  Share2,
  MessageSquare,
  Activity,
  Check,
  X,
  ExternalLink,
  ShieldAlert,
  HelpCircle,
  Camera,
  Layers,
  Thermometer,
  Wind
} from "lucide-react";

export default function GymInformationPage() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "zones" | "equipment" | "schedule" | "coaches" | "rules" | "location" | "reviews"
  >("overview");

  const [selectedZone, setSelectedZone] = useState<any | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);
  const [isBookingTrialOpen, setIsBookingTrialOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState("all");

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    fullName: "",
    phone: "",
    goal: "Tăng cơ & Giảm mỡ",
    preferredTime: "18:00 - 19:30",
    date: new Date().toISOString().split("T")[0],
  });

  // Review Form State
  const [reviewForm, setReviewForm] = useState({
    name: "",
    rating: 5,
    comment: "",
    serviceTag: "Không gian & Thiết bị",
  });
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Gym Center Data
  const [gymInfo, setGymInfo] = useState({
    name: "OmniGym Fitness & Yoga Center",
    slogan: "Nâng tầm thể lực - Bứt phá mọi giới hạn",
    established: "2024",
    totalArea: "2,500 m²",
    rating: "4.9",
    totalReviews: 540,
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    hotline: "1900 8899",
    phone: "0292 388 9988",
    email: "contact@omnigym.vn",
    status: "Đang mở cửa",
    hoursText: "05:30 - 22:00 (Hàng ngày)",
    currentOccupancy: 86,
    maxCapacity: 350,
    temp: "22°C",
    airQuality: "PM2.5: 12 µg/m³ (Rất trong lành)",
  });

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const res = await fetch("/api/gym-info");
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            const d = json.data;
            setGymInfo(prev => ({
              ...prev,
              name: d.name || prev.name,
              slogan: d.slogan || prev.slogan,
              established: d.establishedYear ? String(d.establishedYear) : prev.established,
              totalArea: d.totalArea || prev.totalArea,
              address: d.address || prev.address,
              hotline: d.hotline || prev.hotline,
              phone: d.phone || prev.phone,
              email: d.email || prev.email,
              maxCapacity: d.capacity || prev.maxCapacity,
              hoursText:
                d.operatingHours?.weekdayOpen && d.operatingHours?.weekdayClose
                  ? `${d.operatingHours.weekdayOpen} - ${d.operatingHours.weekdayClose} (Hàng ngày)`
                  : prev.hoursText,
            }));

            if (d.workoutZones && Array.isArray(d.workoutZones) && d.workoutZones.length > 0) {
              setWorkoutZones(d.workoutZones);
            }
          }
        }
      } catch (err) {
        console.warn("Sử dụng thông tin mặc định cho phòng gym:", err);
      }
    };
    fetchGym();
  }, []);

  // Zones data
  const [workoutZones, setWorkoutZones] = useState<any[]>([
    {
      id: "free-weights",
      name: "Khu Tạ Tự Do (Olympic Free Weights Zone)",
      area: "800 m²",
      tag: "weights",
      image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      description:
        "Trang bị đầy đủ hệ thống giàn Squat Racks chuẩn thi đấu IPF, ghế đẩy ngực Olympic Flat/Incline/Decline, dàn tạ tay cao su nguyên khối từ 1kg đến 60kg và sàn nâng tạ Deadlift giảm chấn chuyên dụng.",
      highlights: [
        "10+ Giàn Squat & Power Racks cao cấp",
        "Dàn Dumbbell thép bọc cao su 1kg - 60kg",
        "Sàn Deadlift gỗ tự nhiên bọc cao su chống rung",
        "Đòn tạ chuẩn Olympic Eleiko & Rogue",
      ],
      equipments: ["Eleiko Olympic Barbell", "Rogue Squat Rack", "Ziva Rubber Dumbbells", "Flat Bench Technogym"],
    },
    {
      id: "cardio-panoramic",
      name: "Khu Cardio Toàn Cảnh (Panoramic Cardio Zone)",
      area: "500 m²",
      tag: "cardio",
      image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=80",
      description:
        "Tọa lạc với tầm nhìn toàn cảnh thoáng đãng. Hệ thống hơn 40 máy chạy bộ Technogym Skillrun, máy leo cầu thang StairMaster và xe đạp trượt tuyết Synchro tích hợp màn hình cảm ứng kết nối Netflix, YouTube và mô phỏng lộ trình thực tế.",
      highlights: [
        "40+ Máy Cardio Technogym tích hợp màn hình HD",
        "Cảm biến đo nhịp tim & Calo tiêu hao tự động",
        "Quạt làm mát cá nhân từng máy chạy",
        "Không gian thoáng khí tươi đối lưu 100%",
      ],
      equipments: ["Technogym Skillrun", "StairMaster 8Gx", "Technogym Synchro", "Concept2 Rower"],
    },
    {
      id: "yoga-groupx",
      name: "Studio Yoga & GroupX Cao Cấp",
      area: "400 m²",
      tag: "studio",
      image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      description:
        "Không gian sàn gỗ chống trượt cao cấp cách âm tuyệt đối với hệ thống đèn LED đổi màu theo giai điệu bài tập. Cung cấp các lớp Yoga Ấn Độ, Zumba, BodyPump, RPM, Pilates hàng ngày cùng Master HLV.",
      highlights: [
        "Sàn gỗ chống trượt đạt tiêu chuẩn vũ đạo quốc tế",
        "Hệ thống âm thanh vòm ánh sáng cảm xúc đỉnh cao",
        "Trang bị sẵn thảm Liforme, bóng tập và tạ GroupX",
        "Hơn 30+ lớp học miễn phí mỗi tuần cho hội viên",
      ],
      equipments: ["Thảm tập Liforme", "Bóng Pilates Thụy Sĩ", "Bộ tạ Les Mills SmartBar", "Võng Yoga không trung"],
    },
    {
      id: "sauna-recovery",
      name: "Khu Phục Hồi & Xông Hơi Đá Muối Himalaya",
      area: "350 m²",
      tag: "recovery",
      image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&auto=format&fit=crop&q=80",
      description:
        "Khu vực trị liệu phục hồi cơ bắp tiêu chuẩn spa 5 sao gồm phòng xông hơi khô đá muối Himalaya, xông hơi ướt tinh dầu sả chanh, bồn ngâm đá lạnh Ice Bath hỗ trợ giảm viêm cơ và tăng tốc độ tái tạo thể lực.",
      highlights: [
        "Xông hơi khô Đá muối khoáng Himalaya ion âm",
        "Phòng xông hơi ướt thảo dược tự nhiên",
        "Bồn ngâm lạnh Ice Bath 10-12°C phục hồi thần kinh",
        "Phòng tắm nóng lạnh riêng tư, khăn bông miễn phí",
      ],
      equipments: ["Phòng sauna gỗ thông Phần Lan", "Bồn ngâm Ice Bath lạnh", "Máy sấy Dyson & Amenities"],
    },
    {
      id: "inbody-lab",
      name: "Phòng Đo InBody & Phân Tích Chỉ Số AI",
      area: "150 m²",
      tag: "ai-lab",
      image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
      description:
        "Phòng kiểm tra thể chất ứng dụng công nghệ quét InBody 770 chuyên sâu kết hợp camera AI Omni-Vision phân tích sai lệch tư thế cột sống và tỷ lệ mỡ/cơ từng nhóm cơ thể hoàn toàn miễn phí.",
      highlights: [
        "Máy đo InBody 770 y khoa độ chính xác 98.4%",
        "Phân tích mỡ nội tạng, cơ xương, nước tế bào",
        "Camera AI quét góc lệch vai, vẹo cột sống, gù lưng",
        "In phiếu kết quả & đồng bộ dữ liệu lên OmniGym App",
      ],
      equipments: ["InBody 770 Medical Scanner", "Hệ thống AI OmniVision", "Thước đo chuyên dụng y tế"],
    },
    {
      id: "protein-lounge",
      name: "Quầy Bar Protein & Khu Thư Giãn",
      area: "300 m²",
      tag: "lounge",
      image: "https://images.unsplash.com/photo-1579613832125-5d34a13fe2a1?w=800&auto=format&fit=crop&q=80",
      description:
        "Khu vực thư giãn trước và sau tập với thực đơn Whey Protein Shake, BCAA bù điện giải, sinh tố detox sạch và cà phê nguyên chất, cùng wifi tốc độ cao phục vụ hội viên làm việc hay giao lưu.",
      highlights: [
        "Whey Protein Isolate nhập khẩu pha chế thơm ngon",
        "Nước ép detox thanh lọc và BCAA bù khoáng",
        "Ghế sofa massage thư giãn lưng sau buổi tập nặng",
        "Không gian giao lưu cộng đồng gymer năng động",
      ],
      equipments: ["Máy pha cà phê Ý Nuova Simonelli", "Máy xay sinh tố công nghiệp Blendtec", "Ghế massage công thái học"],
    },
  ]);

  // Coaches data
  const coaches = [
    {
      id: "c1",
      name: "Master PT Lê Minh Tú",
      role: "HEAD COACH • TĂNG CƠ & SỨC MẠNH",
      rating: "4.9",
      reviewsCount: 142,
      exp: "9 năm kinh nghiệm",
      avatarBg: "from-amber-500/20 to-orange-600/30",
      avatarInitials: "MT",
      bio: "Tốt nghiệp chuyên ngành Giáo dục Thể chất, sở hữu chứng chỉ NASM quốc tế. Master Tú đã đào tạo hơn 600 học viên đạt mục tiêu thể hình, chuyên sâu giáo án Hypertrophy và hiệu chỉnh chuyển động.",
      certs: [
        "NASM Certified Personal Trainer",
        "IFBB Pro Academy Bodybuilding Specialist",
        "Chứng chỉ Phục hồi Vận động Biomechanics",
      ],
      specs: ["Hypertrophy Tăng Cơ", "Powerlifting", "Dinh Dưỡng Nâng Cao"],
      schedule: "06:00 - 12:00 & 16:00 - 21:00",
    },
    {
      id: "c2",
      name: "Senior Coach Trần Quốc Bảo",
      role: "SENIOR COACH • GIẢM MỠ & CARDIO HIIT",
      rating: "4.8",
      reviewsCount: 168,
      exp: "10 năm kinh nghiệm",
      avatarBg: "from-blue-500/20 to-cyan-600/30",
      avatarInitials: "QB",
      bio: "Chuyên gia giảm béo cấp tốc thông qua các giáo án cường độ cao HIIT/Tabata, cải thiện sức bền tim mạch và thiết kế thói quen sinh hoạt lành mạnh.",
      certs: [
        "ACE Certified Health Coach",
        "HIIT Performance Master Trainer",
        "Trọng tài thể hình quốc gia",
      ],
      specs: ["Đốt mỡ HIIT", "Sức bền Tim Mạch", "Chuyển Hóa Năng Lượng"],
      schedule: "07:00 - 11:30 & 14:00 - 19:30",
    },
    {
      id: "c3",
      name: "Master Coach Nguyễn Lan Anh",
      role: "YOGA MASTER & PILATES SPECIALIST",
      rating: "5.0",
      reviewsCount: 95,
      exp: "7 năm kinh nghiệm",
      avatarBg: "from-pink-500/20 to-rose-600/30",
      avatarInitials: "LA",
      bio: "Huấn luyện viên Yoga quốc tế được cấp phép bởi Yoga Alliance USA. Chuyên gia trị liệu đau mỏi cổ vai gáy, cải thiện độ dẻo dai toàn thân và thiền định cân bằng thân tâm.",
      certs: [
        "RYT-500 Yoga Alliance International",
        "Pilates Reformer & Mat Master Trainer",
        "Trị liệu Cột sống & Phục hồi Khớp",
      ],
      specs: ["Yoga Hatha/Vinyasa", "Pilates Sửa Dáng", "Trị Liệu Cổ Vai Gáy"],
      schedule: "06:00 - 10:00 & 17:00 - 20:30",
    },
    {
      id: "c4",
      name: "Coach Hoàng Nam",
      role: "FUNCTIONAL & KICKFIT TRAINER",
      rating: "4.9",
      reviewsCount: 84,
      exp: "5 năm kinh nghiệm",
      avatarBg: "from-emerald-500/20 to-teal-600/30",
      avatarInitials: "HN",
      bio: "Cựu vận động viên Muay Thái và Boxing, huấn luyện Kickfit đốt mỡ cực nhanh kết hợp kỹ năng tự vệ thực chiến và rèn luyện phản xạ nhanh nhạy.",
      certs: [
        "Kickboxing & Muay Thai Pro Coach",
        "Functional Movement Screen (FMS) Level 2",
        "TRX Suspension Master Trainer",
      ],
      specs: ["Kickfit & Boxing", "Phản Xạ & Sức Bật", "Tự Vệ Thực Chiến"],
      schedule: "08:00 - 12:00 & 15:00 - 21:00",
    },
  ];

  // Rules list
  const rules = [
    {
      title: "Trang phục & Giày tập",
      desc: "Học viên bắt buộc mang giày thể thao có đế sạch và mặc trang phục thể thao lịch sự, co giãn, thấm hút tốt khi vào khu vực sàn tập.",
      icon: <Dumbbell className="w-4 h-4 text-emerald-400" />,
    },
    {
      title: "Khăn tập cá nhân & Vệ sinh",
      desc: "Luôn trải khăn tập cá nhân lên đệm ghế của máy tập và dùng dung dịch lau khử khuẩn có sẵn tại các trạm để lau khô thiết bị sau khi sử dụng.",
      icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
    },
    {
      title: "Quy củ cất tạ về giá",
      desc: "Sau khi hoàn thành hiệp tập, vui lòng tháo bánh tạ khỏi đòn và xếp tạ đơn (Dumbbell) về đúng vị trí khối lượng đã được đánh dấu trên giá.",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    },
    {
      title: "Bảo quản tài sản & Tủ Locker",
      desc: "Sử dụng hệ thống tủ Locker FaceID/mã PIN được cấp. OmniGym không chịu trách nhiệm đối với tư trang có giá trị cao không gửi đúng quy định.",
      icon: <Lock className="w-4 h-4 text-emerald-400" />,
    },
    {
      title: "Văn hóa sàn tập & Không quay chụp phản cảm",
      desc: "Giữ trật tự chung, không thả tạ rơi tự do từ trên cao gây nguy hiểm. Tôn trọng không gian riêng tư của các học viên khác khi quay video.",
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
    },
    {
      title: "Huấn luyện viên ngoài",
      desc: "Để đảm bảo an toàn chuyên môn và an ninh, tuyệt đối không tự ý dẫn người ngoài vào dạy cá nhân mà chưa có sự chấp thuận từ Ban Giám Đốc.",
      icon: <ShieldAlert className="w-4 h-4 text-amber-400" />,
    },
  ];

  // Reviews data
  const [reviewsList, setReviewsList] = useState([
    {
      id: "r1",
      user: "Nguyễn Tuấn Anh",
      tier: "Hội viên Kim Cương (Tập 1 năm)",
      rating: 5,
      date: "14/03/2026",
      tag: "Không gian & Thiết bị",
      comment:
        "Phòng tập siêu rộng 2500m², dàn tạ Technogym và Eleiko chuẩn thi đấu cầm rất bám tay. Khu xông hơi đá muối xịn sò như resort 5 sao. Đáng đồng tiền bát gạo!",
    },
    {
      id: "r2",
      user: "Phạm Thảo My",
      tier: "Hội viên Platinum (Tập 6 tháng)",
      rating: 5,
      date: "08/03/2026",
      tag: "Huấn luyện viên",
      comment:
        "Mình theo học PT Lan Anh lớp Yoga và Pilates trị liệu, sau 2 tháng chứng đau lưng cổ vai gáy văn phòng khỏi hẳn. PT có tâm và hướng dẫn cực kỳ tỉ mỉ.",
    },
    {
      id: "r3",
      user: "Đỗ Quốc Cường",
      tier: "Hội viên Gold (Tập 3 tháng)",
      rating: 5,
      date: "28/02/2026",
      tag: "Dịch vụ & Tiện ích",
      comment:
        "App OmniGym có đo InBody và theo dõi bài tập AI thông minh. Quầy Protein Bar sau tập pha Whey bắp dừa ngon ngất ngây. Bãi đỗ xe ô tô rộng rãi miễn phí.",
    },
    {
      id: "r4",
      user: "Vũ Hải Đăng",
      tier: "Hội viên Silver",
      rating: 4,
      date: "19/02/2026",
      tag: "Không gian & Thiết bị",
      comment:
        "Máy móc đa dạng không bao giờ phải chờ tạ. Giờ cao điểm 18:00 hơi đông một chút nhưng sàn tập rộng và điều hòa mát lạnh nên vẫn rất thoải mái.",
    },
  ]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.fullName || !bookingForm.phone) return;
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setIsBookingTrialOpen(false);
      setBookingForm({
        fullName: "",
        phone: "",
        goal: "Tăng cơ & Giảm mỡ",
        preferredTime: "18:00 - 19:30",
        date: new Date().toISOString().split("T")[0],
      });
    }, 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.comment) return;
    const newRev = {
      id: Date.now().toString(),
      user: reviewForm.name,
      tier: "Hội viên Trải nghiệm",
      rating: reviewForm.rating,
      date: "Hôm nay",
      tag: reviewForm.serviceTag,
      comment: reviewForm.comment,
    };
    setReviewsList([newRev, ...reviewsList]);
    setReviewSuccess(true);
    setTimeout(() => {
      setReviewSuccess(false);
      setIsReviewModalOpen(false);
      setReviewForm({ name: "", rating: 5, comment: "", serviceTag: "Không gian & Thiết bị" });
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-7xl mx-auto pb-16 relative">
      {/* ========================================================================= */}
      {/* 1. HERO BANNER: OMNIGYM CENTER */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-zinc-800/80 bg-gradient-to-b from-[#0e1628] via-[#0b101d] to-[#070b13] shadow-2xl p-6 lg:p-10">
        {/* Background Ambient Glow & Patterns */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="space-y-4 max-w-3xl">
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {gymInfo.status} • {gymInfo.hoursText}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Star className="w-3 h-3 fill-amber-400 stroke-none" /> {gymInfo.rating} ({gymInfo.totalReviews}+ Đánh giá)
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-850/80 text-zinc-350 border border-zinc-750">
                2,500 m² Olympic Hub
              </span>
            </div>

            {/* Title & Slogan */}
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {gymInfo.name}
              </h1>
              <p className="text-emerald-400 text-sm sm:text-base font-bold mt-1 tracking-wide">
                ✦ {gymInfo.slogan}
              </p>
            </div>

            {/* Address & Hotline quick info */}
            <div className="flex flex-wrap gap-y-2 gap-x-6 text-xs text-zinc-400 pt-1">
              <button
                type="button"
                onClick={() => setIsMapModalOpen(true)}
                className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-pointer text-left group"
                title="Bấm để mở bản đồ vị trí"
              >
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="hover:underline">{gymInfo.address}</span>
              </button>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hotline: <strong className="text-white font-mono">{gymInfo.hotline}</strong></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-3">
              <button
                onClick={() => setIsBookingTrialOpen(true)}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4" /> Đặt Lịch Tập Thử Miễn Phí
              </button>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  gymInfo.address || "OmniGym Cần Thơ"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-200 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 hover:-translate-y-0.5"
              >
                <Navigation className="w-4 h-4 text-emerald-400" /> Chỉ Đường Google Maps
              </a>

              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="px-4 py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-300 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
              >
                <Star className="w-4 h-4 text-amber-400" /> Viết Đánh Giá
              </button>
            </div>

            {/* Live Center Status Indicators */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-800/60 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mật độ: <strong className="text-white font-mono">{gymInfo.currentOccupancy}/{gymInfo.maxCapacity}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                <span>Nhiệt độ sàn: <strong className="text-white font-mono">{gymInfo.temp}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-emerald-400" />
                <span>Không khí: <strong className="text-emerald-400 font-mono">PM2.5 Rất tốt</strong></span>
              </div>
            </div>
          </div>

          {/* Right Live Google Map Embed directly visible */}
          <div className="w-full lg:w-[440px] bg-[#070b13]/90 backdrop-blur-md border border-[#1a2438] rounded-2xl p-4 space-y-3 shadow-2xl shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Bản Đồ Vị Trí Phòng Tập
              </span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  gymInfo.address || "OmniGym Cần Thơ"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline"
              >
                <Navigation className="w-3 h-3" /> Chỉ đường đi
              </a>
            </div>

            {/* Live Map Iframe */}
            <div className="relative w-full h-[220px] sm:h-[240px] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
              <iframe
                title="OmniGym Live Map Hero"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  gymInfo.address || "OmniGym Cần Thơ"
                )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <div className="flex items-center gap-1.5 truncate max-w-[270px]">
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{gymInfo.address}</span>
              </div>
              <span className="font-mono text-white text-[11px] shrink-0 font-bold">{gymInfo.hotline}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. NAVIGATION TABS */}
      {/* ========================================================================= */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-800 text-xs font-bold scrollbar-none">
        {[
          { id: "overview", label: "Tổng Quan & Không Gian", icon: <Info className="w-4 h-4" /> },
          { id: "zones", label: "Khu Vực & Tiện Ích", icon: <Layers className="w-4 h-4" /> },
          { id: "equipment", label: "Trang Thiết Bị Olympic", icon: <Dumbbell className="w-4 h-4" /> },
          { id: "schedule", label: "Lịch Mở Cửa & Giờ Vàng", icon: <Clock className="w-4 h-4" /> },
          { id: "coaches", label: "Đội Ngũ HLV / PT", icon: <Users className="w-4 h-4" /> },
          { id: "rules", label: "Nội Quy Sàn Tập", icon: <ShieldCheck className="w-4 h-4" /> },
          { id: "location", label: "Vị Trí & Đỗ Xe", icon: <MapPin className="w-4 h-4" /> },
          { id: "reviews", label: `Đánh Giá (${reviewsList.length})`, icon: <Star className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === tab.id
                ? "bg-emerald-500 text-zinc-950 font-black border-emerald-500 shadow-md shadow-emerald-500/10"
                : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-white hover:border-zinc-700"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-fade-in">
          {/* 4 Feature Highlights Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "2,500m² Không Gian Đẳng Cấp",
                desc: "Sàn tập rộng rãi không gian mở, trần cao 6m đối lưu không khí tươi 100%.",
                icon: <Layers className="w-5 h-5 text-emerald-400" />,
                badge: "Không gian",
              },
              {
                title: "100% Máy Nhập Chuẩn Olympic",
                desc: "Thiết bị chính hãng Technogym (Ý), Eleiko và Life Fitness nhập khẩu nguyên chiếc.",
                icon: <Dumbbell className="w-5 h-5 text-blue-400" />,
                badge: "Trang thiết bị",
              },
              {
                title: "Hệ Sinh Thái AI Độc Quyền",
                desc: "Check-in FaceID, quét chỉ số InBody 770 và camera AI gợi ý bài tập thông minh.",
                icon: <Sparkles className="w-5 h-5 text-amber-400" />,
                badge: "Công nghệ",
              },
              {
                title: "Trị Liệu & Xông Hơi 5 Sao",
                desc: "Sauna đá muối Himalaya, bồn ngâm lạnh Ice Bath, phòng tắm sang trọng.",
                icon: <HeartPulse className="w-5 h-5 text-rose-400" />,
                badge: "Phục hồi",
              },
            ].map((feat, idx) => (
              <div
                key={idx}
                className="bg-[#0d1527] border border-[#1a2438] hover:border-emerald-500/30 rounded-2xl p-5 space-y-3 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-[#070b13] border border-zinc-800 rounded-xl group-hover:scale-105 transition-transform">
                    {feat.icon}
                  </div>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest px-2 py-0.5 bg-zinc-900 rounded border border-zinc-800">
                    {feat.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Photo Gallery with Filter */}
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-400" /> Không Gian Tập Luyện Thực Tế
                </h2>
                <p className="text-xs text-zinc-400 mt-1">Hình ảnh trải nghiệm thực tế tại trung tâm OmniGym</p>
              </div>

              {/* Gallery Filters */}
              <div className="flex flex-wrap gap-1.5 bg-[#070b13] p-1 rounded-xl border border-zinc-800 text-xs font-bold">
                {[
                  { id: "all", label: "Tất cả" },
                  { id: "weights", label: "Khu tạ tự do" },
                  { id: "cardio", label: "Cardio View" },
                  { id: "studio", label: "Yoga Studio" },
                  { id: "recovery", label: "Xông hơi & Spa" },
                ].map(flt => (
                  <button
                    key={flt.id}
                    onClick={() => setGalleryFilter(flt.id)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      galleryFilter === flt.id
                        ? "bg-emerald-500 text-zinc-950 font-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {workoutZones
                .filter(z => galleryFilter === "all" || z.tag === galleryFilter)
                .map(zone => (
                  <div
                    key={zone.id}
                    onClick={() => setSelectedZone(zone)}
                    className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] cursor-pointer hover:border-emerald-500/40 transition-all duration-300 shadow-lg"
                  >
                    <div className="relative h-56 w-full overflow-hidden bg-zinc-900">
                      <img
                        src={zone.image}
                        alt={zone.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 backdrop-blur-md border border-emerald-500/30 text-emerald-400 rounded-lg text-[10px] font-black uppercase">
                        {zone.area}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="font-extrabold text-sm text-white group-hover:text-emerald-400 transition-colors">
                        {zone.name}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{zone.description}</p>
                      <div className="pt-2 flex items-center justify-between text-xs font-bold text-emerald-400">
                        <span>Khám phá khu vực này</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Quick Schedule & Direct CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gradient-to-r from-emerald-950/40 via-[#0d1527] to-[#070b13] border border-emerald-500/20 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Ưu đãi chào đón thành viên mới
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                  Trải nghiệm 01 buổi tập miễn phí & Đo chỉ số InBody 770
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
                  Đăng ký ngay hôm nay để nhận quyền sử dụng toàn bộ khu vực sàn tập, xông hơi đá muối và được Huấn
                  luyện viên trưởng tư vấn lộ trình cá nhân hóa hoàn toàn miễn phí.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setIsBookingTrialOpen(true)}
                  className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-widest cursor-pointer transition-all inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Nhận Vé Tập Thử Ngay <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Contact Box */}
            <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" /> Kênh Hỗ Trợ 24/7
                </h4>
                <div className="space-y-2.5 text-xs text-zinc-300">
                  <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                    <span className="text-zinc-400">Hotline tư vấn:</span>
                    <strong className="text-emerald-400 font-mono text-sm">{gymInfo.hotline}</strong>
                  </p>
                  <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                    <span className="text-zinc-400">Bàn lễ tân:</span>
                    <strong className="text-white font-mono">{gymInfo.phone}</strong>
                  </p>
                  <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                    <span className="text-zinc-400">Email hỗ trợ:</span>
                    <strong className="text-white">{gymInfo.email}</strong>
                  </p>
                </div>
              </div>

              <a
                href={`tel:${gymInfo.hotline}`}
                className="w-full py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-200 hover:text-white font-bold text-xs rounded-xl text-center block transition-all"
              >
                📞 Gọi Hotline Ngay
              </a>
            </div>
          </div>

          {/* Inline Interactive Google Maps Section in Tab 1 Overview */}
          <div id="gym-map" className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" /> Bản Đồ Vị Trí Phòng Tập
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Bản đồ Google Maps vệ tinh và chỉ đường trực tiếp tới trung tâm {gymInfo.name}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    gymInfo.address || "OmniGym Cần Thơ"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all uppercase tracking-wider shrink-0"
                >
                  <Navigation className="w-4 h-4" /> Chỉ Đường Google Maps
                </a>
              </div>
            </div>

            {/* Embedded Live Map */}
            <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden border border-zinc-800 bg-[#070b13]">
              <iframe
                title="Google Maps Location Overview"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  gymInfo.address || "OmniGym Cần Thơ"
                )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />
            </div>

            {/* Quick Location Points */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Địa chỉ chính thức
                </span>
                <p className="font-bold text-white leading-relaxed">{gymInfo.address}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" /> Hotline tiếp đón
                </span>
                <p className="font-mono font-bold text-emerald-400 text-sm">{gymInfo.hotline}</p>
                <p className="text-[10px] text-zinc-500">Hỗ trợ chỉ đường & đặt chỗ gửi xe</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-emerald-400" /> Tiện ích bãi đỗ xe
                </span>
                <p className="font-bold text-white">Miễn phí ô tô & xe máy</p>
                <p className="text-[10px] text-zinc-500">Camera AI & bảo vệ trực 24/24</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ZONES & AMENITIES */}
      {/* ========================================================================= */}
      {activeTab === "zones" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {workoutZones.map(zone => (
              <div
                key={zone.id}
                className="bg-[#0d1527] border border-[#1a2438] rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between group hover:border-emerald-500/30 transition-all"
              >
                <div className="relative h-64 w-full bg-zinc-900 overflow-hidden">
                  <img
                    src={zone.image}
                    alt={zone.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1527] via-transparent to-black/30" />
                  <span className="absolute top-4 left-4 px-3 py-1 bg-black/75 backdrop-blur-md rounded-xl text-xs font-black text-emerald-400 border border-emerald-500/30">
                    Diện tích: {zone.area}
                  </span>
                </div>

                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors">
                      {zone.name}
                    </h3>
                    <p className="text-xs text-zinc-350 leading-relaxed">{zone.description}</p>

                    <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">
                        Đặc điểm nổi bật:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {zone.highlights.map((h, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-800/60 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {zone.equipments.slice(0, 2).map((eq, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-[#070b13] border border-zinc-800 text-[10px] text-zinc-400 rounded-md"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => setSelectedZone(zone)}
                      className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 font-bold text-xs rounded-xl transition-all"
                    >
                      Chi tiết khu vực
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: OLYMPIC EQUIPMENT */}
      {/* ========================================================================= */}
      {activeTab === "equipment" && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-400" /> Hệ Thống Trang Thiết Bị Chuẩn Thi Đấu Olympic
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Tất cả máy móc tại OmniGym đều được nhập khẩu nguyên kiện chính hãng, bảo trì định kỳ hàng tuần.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  brand: "Technogym (Italy)",
                  category: "Cardio & Smart Treadmills",
                  models: ["Skillrun TX", "Excite Live Synchro", "Skillbike Pro"],
                  feature: "Màn hình cảm ứng 21 inch mô phỏng cung đường chạy thực tế, cảm biến nhịp tim Polar.",
                },
                {
                  brand: "Eleiko (Sweden)",
                  category: "Olympic Powerlifting & Barbells",
                  models: ["IPF Competition Bar 20kg", "IWF Training Bar", "Bumper Plates"],
                  feature: "Thép Thụy Điển chịu tải 1,500kg, độ nhám Knurl chuẩn thi đấu quốc tế không trơn trượt.",
                },
                {
                  brand: "Rogue Fitness (USA)",
                  category: "Squat Racks & Rig Systems",
                  models: ["Monster Lite Rigs", "Monster Squat Stand", "Safety Spotter Arms"],
                  feature: "Thép hộp 3x3 inch siêu vững chãi, chốt an toàn khóa tải trọng nặng tuyệt đối.",
                },
                {
                  brand: "Life Fitness (USA)",
                  category: "Selectorized Pin-loaded Machines",
                  models: ["Signature Series Chest Press", "Lat Pulldown Pro", "Leg Extension"],
                  feature: "Đường chuyển động công thái học mô phỏng chính xác trục khớp xương tự nhiên.",
                },
                {
                  brand: "InBody (Korea)",
                  category: "Medical Body Composition Analyzer",
                  models: ["InBody 770 Clinical Grade"],
                  feature: "Đo lường 6 tần số dòng điện sinh học, phân tích nước nội bào/ngoại bào và mỡ nội tạng.",
                },
                {
                  brand: "Concept2 (USA)",
                  category: "Indoor Rowing & SkiErg",
                  models: ["Model D Rower PM5", "SkiErg Stand"],
                  feature: "Bánh đà kháng lực gió tự nhiên, tiêu chuẩn rèn luyện thể lực của các vận động viên Olympic.",
                },
              ].map((eq, idx) => (
                <div key={idx} className="bg-[#070b13] border border-[#1a2438] rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                        {eq.brand}
                      </span>
                      <h3 className="text-sm font-extrabold text-white mt-0.5">{eq.category}</h3>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold">
                      Chính hãng
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">{eq.feature}</p>

                  <div className="pt-2 border-t border-zinc-850 space-y-1">
                    <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Thiết bị tiêu biểu:</span>
                    <div className="flex flex-wrap gap-1">
                      {eq.models.map((m, i) => (
                        <span key={i} className="text-[10px] bg-[#0d1527] px-2 py-0.5 rounded text-zinc-300 border border-zinc-800">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: SCHEDULE & GOLDEN HOURS */}
      {/* ========================================================================= */}
      {activeTab === "schedule" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Schedule Table */}
            <div className="lg:col-span-2 bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-400" /> Thời Gian Hoạt Động & Khung Giờ Tập Lý Tưởng
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  OmniGym mở cửa xuyên suốt 7 ngày trong tuần, kể cả ngày lễ để đảm bảo chuỗi ngày tập luyện không bị gián đoạn.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-[#070b13] border border-[#1a2438] rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-sm text-white">Thứ 2 - Thứ 6</h3>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                      Ngày thường
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-black text-emerald-400 font-mono">05:30 - 22:00</p>
                    <p className="text-xs text-zinc-400">Thời gian mở cửa liên tục 16.5 tiếng/ngày</p>
                  </div>
                </div>

                <div className="p-5 bg-[#070b13] border border-[#1a2438] rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-extrabold text-sm text-white">Thứ 7 & Chủ Nhật</h3>
                    <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full font-bold">
                      Cuối tuần
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-black text-amber-400 font-mono">06:00 - 21:30</p>
                    <p className="text-xs text-zinc-400">Phục vụ các lớp Yoga & GroupX đặc biệt</p>
                  </div>
                </div>
              </div>

              {/* Traffic Density Chart */}
              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" /> Mật Độ Sàn Tập Theo Khung Giờ Trong Ngày
                </h3>

                <div className="space-y-2.5">
                  {[
                    { time: "05:30 - 07:00", label: "Sáng sớm (Khởi động ngày mới)", density: 25, status: "Thoáng đãng", color: "bg-emerald-500" },
                    { time: "07:00 - 08:30", label: "Cao điểm sáng", density: 55, status: "Vừa phải", color: "bg-teal-500" },
                    { time: "08:30 - 11:30", label: "Khung giờ vàng sáng (Rất thoải mái)", density: 20, status: "Rất vắng", color: "bg-emerald-400" },
                    { time: "11:30 - 14:00", label: "Buổi trưa (Nghỉ trưa công sở)", density: 35, status: "Thoáng", color: "bg-emerald-500" },
                    { time: "14:00 - 16:30", label: "Khung giờ vàng chiều", density: 30, status: "Thoáng", color: "bg-emerald-400" },
                    { time: "17:00 - 19:30", label: "Cao điểm tối (Sau giờ làm)", density: 85, status: "Đông vui", color: "bg-orange-500" },
                    { time: "19:30 - 22:00", label: "Buổi tối muộn (Thư giãn nhẹ nhàng)", density: 40, status: "Dễ chịu", color: "bg-teal-400" },
                  ].map((row, i) => (
                    <div key={i} className="p-3 bg-[#070b13] rounded-xl border border-zinc-850 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="w-40 shrink-0">
                        <p className="font-mono font-bold text-white">{row.time}</p>
                        <p className="text-[10px] text-zinc-500 truncate">{row.label}</p>
                      </div>
                      <div className="flex-1 flex items-center gap-3">
                        <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                          <div className={`h-full ${row.color}`} style={{ width: `${row.density}%` }} />
                        </div>
                        <span className="w-16 text-right font-mono font-bold text-zinc-400 text-[11px]">{row.density}%</span>
                      </div>
                      <span className="w-24 text-right text-[10px] font-bold text-zinc-400 shrink-0">{row.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Holiday Notes & Amenities */}
            <div className="space-y-6">
              <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Dịch Vụ Miễn Phí Đi Kèm
                </h3>
                <div className="space-y-2.5 text-xs text-zinc-300">
                  {[
                    "Khăn tập mềm vô trùng phát tại quầy lễ tân",
                    "Nước ion kiềm & trà thảo mộc miễn phí",
                    "Phòng xông hơi đá muối & xông hơi ướt",
                    "Tủ Locker điện tử FaceID riêng biệt",
                    "Bãi đỗ xe ô tô & xe máy an ninh 24/7",
                    "Wifi tốc độ cao 500Mbps toàn sàn",
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 p-2 rounded-xl bg-[#070b13]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 space-y-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400" /> Ghi Chú Ngày Lễ
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  OmniGym mở cửa phục vụ hội viên tất cả các ngày lễ trong năm (30/4, 1/5, 2/9, Tết Dương Lịch). Riêng
                  Tết Âm Lịch đóng cửa 03 ngày từ 30 tháng Chạp đến hết Mùng 2 Tết.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: COACHES */}
      {/* ========================================================================= */}
      {activeTab === "coaches" && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" /> Đội Ngũ Huấn Luyện Viên Trưởng Tại OmniGym
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  100% HLV sở hữu chứng chỉ quốc tế NASM, ACE, IFBB với trên 5 năm kinh nghiệm thực chiến.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {coaches.map(coach => (
                <div
                  key={coach.id}
                  onClick={() => setSelectedCoach(coach)}
                  className="p-6 rounded-2xl border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/40 cursor-pointer transition-all duration-300 space-y-5 group shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-lg font-black shrink-0 shadow-md border border-white/10`}
                      >
                        {coach.avatarInitials}
                      </div>
                      <div>
                        <h3 className="font-black text-base text-white group-hover:text-emerald-400 transition-colors">
                          {coach.name}
                        </h3>
                        <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5">{coach.role}</p>
                        <p className="text-xs text-zinc-500 mt-1">{coach.exp}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 text-amber-400 text-xs font-black shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" /> {coach.rating}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{coach.bio}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {coach.specs.map((spec, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-[#0d1527] border border-zinc-800 text-[10px] font-bold text-zinc-300 rounded-lg"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-zinc-850 flex items-center justify-between text-xs">
                    <span className="text-zinc-500 font-mono">⏱️ {coach.schedule}</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1 group-hover:underline">
                      Xem hồ sơ & Đặt lịch <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: RULES */}
      {/* ========================================================================= */}
      {activeTab === "rules" && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
            <div>
              <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" /> Nội Quy & Tiêu Chuẩn Văn Minh Sàn Tập
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Nhằm tạo môi trường tập luyện an toàn, tích cực và văn minh cho toàn thể cộng đồng hội viên OmniGym.
              </p>
            </div>

            <div className="space-y-4">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-[#070b13] border border-[#1a2438]"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 font-mono font-black text-xs">
                    0{idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-white">{rule.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{rule.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: LOCATION & PARKING */}
      {/* ========================================================================= */}
      {activeTab === "location" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" /> Vị Trí & Hướng Dẫn Đường Đi
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Tọa lạc tại vị trí trung tâm sầm uất, giao thông thuận tiện với 2 mặt tiền lớn.
                </p>
              </div>

              {/* Interactive Google Map Frame */}
              <div className="relative h-80 rounded-2xl overflow-hidden border border-zinc-800 bg-[#070b13]">
                <iframe
                  title="Google Maps Location"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(gymInfo.address || 'OmniGym Cần Thơ')}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#070b13] border border-zinc-800">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">Điểm đến</span>
                  <p className="text-xs text-white font-bold">{gymInfo.name} - {gymInfo.address}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gymInfo.address || 'OmniGym Cần Thơ')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all uppercase tracking-wider shrink-0"
                >
                  <Navigation className="w-4 h-4" /> Mở Trên Google Maps
                </a>
              </div>

              {/* Parking details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-2">
                  <h3 className="font-bold text-xs text-white flex items-center gap-2">
                    <Car className="w-4 h-4 text-emerald-400" /> Bãi Đỗ Xe Ô Tô
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Sức chứa hơn 40 ô tô có mái che, bảo vệ hướng dẫn đỗ xe miễn phí cho hội viên.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-2">
                  <h3 className="font-bold text-xs text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> Bãi Đỗ Xe Máy Thông Minh
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Quẹt thẻ từ tự động, hệ thống camera AI an ninh 24/24 giám sát tài sản an toàn.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Contact summary */}
            <div className="space-y-6">
              <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Thông Tin Liên Hệ</h3>
                <div className="space-y-3 text-xs text-zinc-300">
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Địa chỉ:</span>
                    <p className="font-bold text-white mt-0.5">{gymInfo.address}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Hotline:</span>
                    <p className="font-mono font-bold text-emerald-400 mt-0.5 text-base">{gymInfo.hotline}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Email:</span>
                    <p className="font-bold text-white mt-0.5">{gymInfo.email}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Giờ làm việc:</span>
                    <p className="font-bold text-white mt-0.5">{gymInfo.hoursText}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: REVIEWS */}
      {/* ========================================================================= */}
      {activeTab === "reviews" && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" /> Đánh Giá & Trải Nghiệm Của Hội Viên
                </h2>
                <p className="text-xs text-zinc-400 mt-1">Cảm nhận thực tế từ các học viên đang tập luyện tại OmniGym</p>
              </div>

              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Star className="w-4 h-4" /> Viết Đánh Giá Của Bạn
              </button>
            </div>

            {/* Score Overview */}
            <div className="bg-[#070b13] border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-8">
              <div className="text-center sm:border-r sm:border-zinc-800 sm:pr-8">
                <span className="text-5xl font-black text-white font-mono">{gymInfo.rating}</span>
                <div className="flex justify-center text-amber-400 mt-2 gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 stroke-none" />
                  ))}
                </div>
                <span className="text-xs text-zinc-400 mt-1 block font-bold">{gymInfo.totalReviews}+ nhận xét</span>
              </div>

              <div className="flex-1 w-full space-y-2 text-xs text-zinc-400">
                {[
                  { star: "5 sao", pct: 92 },
                  { star: "4 sao", pct: 6 },
                  { star: "3 sao", pct: 2 },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-10 font-bold">{s.star}</span>
                    <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${s.pct}%` }} />
                    </div>
                    <span className="w-10 text-right font-mono text-white font-bold">{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewsList.map(rev => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
                        {rev.user[0]}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white">{rev.user}</h4>
                        <p className="text-[10px] text-zinc-500">{rev.tier}</p>
                      </div>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 stroke-none" />
                      ))}
                    </div>
                  </div>

                  <p className="text-zinc-300 leading-relaxed">{rev.comment}</p>

                  <div className="pt-2 border-t border-zinc-850 flex justify-between items-center text-[10px] text-zinc-500 font-bold">
                    <span className="px-2 py-0.5 bg-[#0d1527] rounded text-emerald-400 border border-zinc-800">
                      #{rev.tag}
                    </span>
                    <span>{rev.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: BOOKING TRIAL */}
      {/* ========================================================================= */}
      {isBookingTrialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0e1628] border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#070b13]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-black">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-white">Đăng Ký Tập Thử Miễn Phí</h3>
                  <p className="text-[10px] text-zinc-400">Trải nghiệm 01 buổi tập chuẩn 5 sao tại OmniGym</p>
                </div>
              </div>
              <button
                onClick={() => setIsBookingTrialOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {bookingSuccess ? (
                <div className="py-8 text-center space-y-3 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-black text-white">Đăng Ký Thành Công!</h4>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                    Chuyên viên tư vấn OmniGym sẽ liên hệ lại với bạn qua SĐT <strong>{bookingForm.phone}</strong> trong vòng 15 phút để xác nhận lịch tập thử.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Họ và tên của bạn</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: Nguyễn Văn A"
                      value={bookingForm.fullName}
                      onChange={e => setBookingForm({ ...bookingForm, fullName: e.target.value })}
                      className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Số điện thoại liên hệ</label>
                    <input
                      type="tel"
                      required
                      placeholder="VD: 0912 345 678"
                      value={bookingForm.phone}
                      onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })}
                      className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="font-bold text-zinc-400">Mục tiêu tập luyện</label>
                      <select
                        value={bookingForm.goal}
                        onChange={e => setBookingForm({ ...bookingForm, goal: e.target.value })}
                        className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Tăng cơ & Giảm mỡ">Tăng cơ & Giảm mỡ</option>
                        <option value="Giảm cân cấp tốc">Giảm cân cấp tốc</option>
                        <option value="Tăng sức mạnh">Tăng sức mạnh</option>
                        <option value="Yoga & Trị liệu">Yoga & Trị liệu</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-zinc-400">Khung giờ mong muốn</label>
                      <select
                        value={bookingForm.preferredTime}
                        onChange={e => setBookingForm({ ...bookingForm, preferredTime: e.target.value })}
                        className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="06:30 - 08:00">06:30 - 08:00 (Sáng)</option>
                        <option value="11:30 - 13:00">11:30 - 13:00 (Trưa)</option>
                        <option value="18:00 - 19:30">18:00 - 19:30 (Tối)</option>
                        <option value="20:00 - 21:30">20:00 - 21:30 (Tối muộn)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[10px] text-emerald-400 leading-relaxed">
                    ✨ Miễn phí đo chỉ số cơ thể InBody 770 & Khăn tập + Nước uống ion kiềm trong buổi trải nghiệm.
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setIsBookingTrialOpen(false)}
                      className="px-4 py-2.5 bg-zinc-900 text-zinc-400 font-bold rounded-xl"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider transition-all"
                    >
                      Xác Nhận Đăng Ký
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: WRITE REVIEW */}
      {/* ========================================================================= */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0e1628] border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#070b13]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center font-black">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <h3 className="font-black text-base text-white">Viết Đánh Giá Phòng Tập</h3>
                  <p className="text-[10px] text-zinc-400">Chia sẻ cảm nhận của bạn về OmniGym</p>
                </div>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {reviewSuccess ? (
                <div className="py-8 text-center space-y-3 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-black text-white">Cảm Ơn Đánh Giá Của Bạn!</h4>
                  <p className="text-xs text-zinc-400">Đánh giá đã được ghi nhận và hiển thị lên hệ thống.</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Tên của bạn</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: Hoàng Minh"
                      value={reviewForm.name}
                      onChange={e => setReviewForm({ ...reviewForm, name: e.target.value })}
                      className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Mức độ hài lòng</label>
                    <div className="flex gap-2 p-2 bg-[#070b13] rounded-xl border border-zinc-800">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          className={`p-1.5 rounded-lg transition-all ${
                            reviewForm.rating >= star ? "text-amber-400 scale-110" : "text-zinc-600"
                          }`}
                        >
                          <Star className="w-6 h-6 fill-current stroke-none" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Hạng mục đánh giá</label>
                    <select
                      value={reviewForm.serviceTag}
                      onChange={e => setReviewForm({ ...reviewForm, serviceTag: e.target.value })}
                      className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Không gian & Thiết bị">Không gian & Thiết bị</option>
                      <option value="Huấn luyện viên">Huấn luyện viên</option>
                      <option value="Dịch vụ & Tiện ích">Dịch vụ & Tiện ích</option>
                      <option value="Vệ sinh & Xông hơi">Vệ sinh & Xông hơi</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-zinc-400">Cảm nhận chi tiết</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Chia sẻ trải nghiệm tập luyện thực tế của bạn..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(false)}
                      className="px-4 py-2.5 bg-zinc-900 text-zinc-400 font-bold rounded-xl"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl uppercase tracking-wider"
                    >
                      Gửi Đánh Giá
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: GOOGLE MAPS POPUP */}
      {/* ========================================================================= */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
            onClick={() => setIsMapModalOpen(false)}
          />
          <div className="relative w-full max-w-4xl bg-[#0c1322] border border-[#1e2c4a] rounded-3xl shadow-2xl overflow-hidden z-10 animate-scale-up">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[#1e2c4a] flex items-center justify-between bg-[#0e172a]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    Vị Trí & Bản Đồ OmniGym
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                      Live Map
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{gymInfo.address}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Google Map Iframe */}
            <div className="p-4 sm:p-6 space-y-4">
              <div className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#1e2c4a] bg-zinc-950">
                <iframe
                  title="OmniGym Map Location"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    gymInfo.address || "OmniGym Fitness & Yoga"
                  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              </div>

              {/* Bottom Actions and Info */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-4 text-xs text-zinc-400 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>Hotline: <strong className="text-white font-mono">{gymInfo.hotline}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span>Giờ mở cửa: <strong className="text-white">05:30 - 22:00</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      gymInfo.address || "OmniGym Fitness"
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all uppercase tracking-wider"
                  >
                    <Navigation className="w-4 h-4" /> Chỉ Đường Đi
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      gymInfo.address || "OmniGym Fitness"
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#131b2e] hover:bg-[#1b2640] border border-[#223150] text-zinc-300 hover:text-white font-bold text-xs rounded-xl transition-all"
                  >
                    <ExternalLink className="w-4 h-4" /> Mở Trong Maps
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsMapModalOpen(false)}
                    className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* DRAWER 1: ZONE DETAIL */}
      {/* ========================================================================= */}
      {selectedZone && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedZone(null)} />
          <div className="relative w-full max-w-lg bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#0d1527]">
              <div>
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                  Chi tiết khu vực
                </span>
                <h2 className="text-lg font-black text-white mt-0.5">{selectedZone.name}</h2>
              </div>
              <button
                onClick={() => setSelectedZone(null)}
                className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              <div className="rounded-2xl overflow-hidden border border-zinc-800 h-56 bg-zinc-900">
                <img src={selectedZone.image} alt={selectedZone.name} className="w-full h-full object-cover" />
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Giới thiệu khu vực</h4>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                  {selectedZone.description}
                </p>
              </div>

              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Điểm nổi bật</h4>
                <div className="space-y-2">
                  {selectedZone.highlights.map((h: string, i: number) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Danh mục máy móc</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedZone.equipments.map((eq: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-[#070b13] border border-zinc-750 text-xs font-bold text-zinc-200 rounded-lg"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#0d1527] border-t border-zinc-800">
              <button
                onClick={() => {
                  setSelectedZone(null);
                  setIsBookingTrialOpen(true);
                }}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all"
              >
                Đặt Lịch Trải Nghiệm Khu Vực Này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DRAWER 2: COACH DETAIL */}
      {/* ========================================================================= */}
      {selectedCoach && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedCoach(null)} />
          <div className="relative w-full max-w-md bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#0d1527]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${selectedCoach.avatarBg} flex items-center justify-center text-white text-lg font-black shadow-md`}
                >
                  {selectedCoach.avatarInitials}
                </div>
                <div>
                  <h2 className="text-sm font-black text-white">{selectedCoach.name}</h2>
                  <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5">{selectedCoach.role}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCoach(null)}
                className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Tiểu sử & Kinh nghiệm</h4>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                  {selectedCoach.bio}
                </p>
              </div>

              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chứng chỉ quốc tế</h4>
                <div className="space-y-2">
                  {selectedCoach.certs.map((cert: string, i: number) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-zinc-200">
                      <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{cert}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chuyên môn sâu</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCoach.specs.map((spec: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-[#070b13] border border-zinc-800 text-xs font-bold text-emerald-400 rounded-lg"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#0d1527] rounded-xl border border-zinc-800 text-xs space-y-1">
                <span className="text-zinc-500 uppercase font-bold text-[10px]">Khung giờ trực sàn:</span>
                <p className="font-mono font-bold text-white text-sm">{selectedCoach.schedule}</p>
              </div>
            </div>

            <div className="p-4 bg-[#0d1527] border-t border-zinc-800">
              <button
                onClick={() => {
                  setSelectedCoach(null);
                  setIsBookingTrialOpen(true);
                }}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all"
              >
                Đăng Ký Tập Với {selectedCoach.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
