import moment from "moment";

enum PlanningTimeType {
  DATE_RANGE = 0,
  WEEK_OF_MONTH = 10,
  MONTH_OF_YEAR = 20,
  QUARTER_OF_YEAR = 30,
  YEAR = 40,
}

export function GetPlanningTimeTypeName(type: PlanningTimeType): string {
  switch (type) {
    case PlanningTimeType.DATE_RANGE:
      return "Khoảng thời gian";
    case PlanningTimeType.WEEK_OF_MONTH:
      return "Tuần trong tháng";
    case PlanningTimeType.MONTH_OF_YEAR:
      return "Tháng trong năm";
    case PlanningTimeType.QUARTER_OF_YEAR:
      return "Quý trong năm";
    case PlanningTimeType.YEAR:
      return "Năm";
    default:
      return "";
  }
}

export function GetPickerType(timeType: PlanningTimeType) {
  switch (timeType) {
    case PlanningTimeType.DATE_RANGE:
      return "date";
    case PlanningTimeType.WEEK_OF_MONTH:
      return "week";
    case PlanningTimeType.MONTH_OF_YEAR:
      return "month";
    case PlanningTimeType.QUARTER_OF_YEAR:
      return "quarter";
    default:
      return "date";
  }
}

export function GetDisplayTime(
  startAt: Date,
  endAt: Date,
  type: PlanningTimeType,
): string {
  const start = moment(startAt);
  const end = moment(endAt);

  switch (type) {
    case PlanningTimeType.DATE_RANGE:
      return `${start.format("DD [thg] MM, YYYY")} - ${end.format("DD [thg] MM, YYYY")}`;

    case PlanningTimeType.WEEK_OF_MONTH:
      // "Tuần 3, thg 07 2025"
      return `Tuần ${start.week() - moment(startAt).startOf("month").week() + 1}, thg ${start.format("MM YYYY")}`;

    case PlanningTimeType.MONTH_OF_YEAR:
      // "Tháng 07, 2025"
      return `Tháng ${start.format("MM, YYYY")}`;

    case PlanningTimeType.QUARTER_OF_YEAR:
      // "Quý 3, 2025"
      return `Quý ${start.quarter()}, ${start.format("YYYY")}`;

    case PlanningTimeType.YEAR:
      // "Năm 2025"
      return `Năm ${start.format("YYYY")}`;

    default:
      return `${start.format("DD [thg] MM, YYYY")} - ${end.format("DD [thg] MM, YYYY")}`;
  }
}

export default PlanningTimeType;
