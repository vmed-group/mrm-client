enum PlanningApprovalStatus {
  NEW = 0,
  REJECT = 10,
  APPROVE = 99,
  INVALID = -1,
}

export function GetPlanningApprovalStatusName(
  status: PlanningApprovalStatus,
): string {
  switch (status) {
    case PlanningApprovalStatus.NEW:
      return "Đang chờ duyệt";
    case PlanningApprovalStatus.REJECT:
      return "Đã từ chối";
    case PlanningApprovalStatus.APPROVE:
      return "Đã duyệt";
    case PlanningApprovalStatus.INVALID:
      return "Đã huỷ";
    default:
      return "";
  }
}

export default PlanningApprovalStatus;
