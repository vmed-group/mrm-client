enum AssetScheduleType {
  PLAN = 0,
  MAINTAIN = 10,
  SOLD = 90,
}

export function GetAssetScheduleTypeName(type: AssetScheduleType): string {
  switch (type) {
    case AssetScheduleType.PLAN:
      return "Kế hoạch";
    case AssetScheduleType.MAINTAIN:
      return "Sửa chữa";
    case AssetScheduleType.SOLD:
      return "Bán hàng";
    default:
      return "";
  }
}

export default AssetScheduleType;
