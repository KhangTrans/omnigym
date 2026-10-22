/**
 * =====================================================================
 * OMNIGYM - TRAINER MODULE EXPORTS
 * =====================================================================
 * Cấu trúc module chuẩn cho phân hệ Huấn luyện viên (Trainer).
 * Mỗi màn hình được phân loại theo đúng nghiệp vụ để dễ dàng thay thế
 * mock data bằng API thực tế (Fetch / React Query / Server Actions).
 */

// Helper hooks
export { useId } from "./useId";

// 1. Tổng quan (Dashboard)
export { TrainerDashboard } from "./dashboard/TrainerDashboard";

// 2. Lịch huấn luyện (Calendar / Schedule)
export { TrainerCalendar } from "./calendar/TrainerCalendar";

// 3. Học viên & Tiến độ (Customers & Progress)
export { TrainerCustomers } from "./customers/TrainerCustomers";
export { TrainerCustomerDetail } from "./customers/TrainerCustomerDetail";
export { TrainerCustomerAiPlan, TrainerAiPlan } from "./customers/TrainerCustomerAiPlan";
export { TrainerNutritionPlan } from "./customers/TrainerNutritionPlan";
export { TrainerProgress } from "./customers/TrainerProgress";

// 4. Giáo án tập luyện (Lesson Plans)
export { TrainerLessonPlans } from "./lesson-plans/TrainerLessonPlans";
export { TrainerLessonPlanDetail } from "./lesson-plans/TrainerLessonPlanDetail";
export { PlanBuilder } from "./lesson-plans/TrainerLessonPlanBuilder";
export { TrainerLessonPlanCreate } from "./lesson-plans/TrainerLessonPlanCreate";
export { TrainerLessonPlanEdit } from "./lesson-plans/TrainerLessonPlanEdit";
export { TrainerPlanPublish } from "./lesson-plans/TrainerPlanPublish";
export { TrainerMilestones } from "./lesson-plans/TrainerMilestones";
export { TrainerPlanVersions } from "./lesson-plans/TrainerPlanVersions";

// 5. Thư viện bài tập (Exercises)
export { TrainerExercises } from "./exercises/TrainerExercises";
export { TrainerExerciseDetail } from "./exercises/TrainerExerciseDetail";
export { TrainerExerciseCreate } from "./exercises/TrainerExerciseCreate";
export { TrainerExerciseEdit } from "./exercises/TrainerExerciseEdit";

// 6. Quản lý lịch & Ngày nghỉ (Schedule & Requests)
export {
  TrainerReschedules,
  TrainerRescheduleRequests,
} from "./schedule/TrainerReschedules";
export { TrainerRescheduleCreate } from "./schedule/TrainerRescheduleCreate";
export { TrainerDaysOff } from "./schedule/TrainerDaysOff";

// 7. Buổi tập trực tiếp & Xác thực (Live Sessions & Verification)
export { TrainerLiveSession } from "./sessions/TrainerLiveSession";
export { TrainerSessionVerify } from "./sessions/TrainerSessionVerify";
export { TrainerSessionFeedback } from "./sessions/TrainerSessionFeedback";

// 8. Hồ sơ & Chứng chỉ (Profile & Certificates)
export { TrainerProfile } from "./profile/TrainerProfile";
export { TrainerProfileEdit } from "./profile/TrainerProfileEdit";
export { TrainerCertificates } from "./certificates/TrainerCertificates";
export { TrainerCertificateDetail } from "./certificates/TrainerCertificateDetail";

// 9. Đánh giá & Phản hồi (Reviews)
export { TrainerReviews } from "./reviews/TrainerReviews";
export { TrainerReviewDetail } from "./reviews/TrainerReviewDetail";

// 10. Trò chuyện & Thông báo (Communication)
export { TrainerChat } from "./chat/TrainerChat";
export { TrainerNotifications } from "./notifications/TrainerNotifications";
