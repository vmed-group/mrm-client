enum PlanningStatus {
  DRAFT = 0,
  SUBMIT = 10,
  APPROVE = 20,
  BEFORE_EVENT = 30,
  AFTER_EVENT = 40,
  FINISH = 90,
}

export function GetPlanningStatusName(status: PlanningStatus): string {
  switch (status) {
    case PlanningStatus.DRAFT:
      return "Nháp";
    case PlanningStatus.SUBMIT:
      return "Đã gửi";
    case PlanningStatus.APPROVE:
      return "Đã duyệt";
    case PlanningStatus.BEFORE_EVENT:
      return "Đang diễn ra";
    case PlanningStatus.AFTER_EVENT:
      return "Đã kết thúc";
    case PlanningStatus.FINISH:
      return "Hoàn thành";
    default:
      return "";
  }
}

export default PlanningStatus;
