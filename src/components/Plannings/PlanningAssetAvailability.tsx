import { usePlanningContext } from "../../contexts/planning.context";
import { AssetAvailabilityModel } from "../../services/planning.service";
import GanttChart, { GanttConfig } from "../GanttChart";
import moment from "moment";
import CardInfo from "../CardInfo";
import PlanningAssets from "./PlanningAssets";

const EVENT_STYLE_MAP: Record<string, React.CSSProperties> = {
  current: {
    background: "#e6f4ff",
    border: "1px solid #1677ff",
    borderLeft: "4px solid #1677ff",
  },
  conflict: {
    background: "#fff1f0",
    border: "1px solid #ff4d4f",
    borderLeft: "4px solid #ff4d4f",
  },
  before: {
    background: "#f5f5f5",
    border: "1px solid #bfbfbf",
    borderLeft: "4px solid #bfbfbf",
  },
  after: {
    background: "#f5f5f5",
    border: "1px solid #bfbfbf",
    borderLeft: "4px solid #bfbfbf",
  },
};

export default function PlanningAssetAvailability() {
  const { loading, planning, assetsAvailability } = usePlanningContext();

  const validRows = assetsAvailability.filter(
    (r) =>
      r.scheduleId !== null && r.eventStart !== null && r.eventEnd !== null,
  );

  const config: GanttConfig<AssetAvailabilityModel> = {
    sidebarLabel: "Asset",
    rowMode: "flat",

    getItemId: (item) => item.scheduleId!,

    getRowGroup: (item) => ({
      id: item.id,
      label: item.description + " - " + item.serialNo,
    }),

    getStartDate: (item) => item.eventStart!,
    getEndDate: (item) => item.eventEnd!,

    getEventStyle: (item) =>
      EVENT_STYLE_MAP[item.eventStyleHint!] ?? EVENT_STYLE_MAP.before,

    renderEvent: (item) => (
      <>
        <span className="event-name">{item.planningName}</span>
        {item.isCurrentPlanning && (
          <span
            style={{
              marginLeft: 6,
              fontSize: 10,
              background: "#1677ff",
              color: "#fff",
              borderRadius: 3,
              padding: "1px 5px",
              flexShrink: 0,
            }}
          >
            Hiện tại
          </span>
        )}
        {item.position === "CONFLICT" && !item.isCurrentPlanning && (
          <span
            style={{
              marginLeft: 6,
              fontSize: 10,
              background: "#ff4d4f",
              color: "#fff",
              borderRadius: 3,
              padding: "1px 5px",
              flexShrink: 0,
            }}
          >
            Trùng lịch
          </span>
        )}
      </>
    ),

    renderTooltip: (item) => (
      <div style={{ fontSize: 12, lineHeight: 1.6 }}>
        <div>
          <b>{item.planningName}</b>
        </div>
        <div>
          Asset: <b>{item.serialNo}</b> — {item.description}
        </div>
        <div>
          Trạng thái:{" "}
          <b
            style={{
              color:
                item.availabilityStatus === "UNAVAILABLE"
                  ? "#ff4d4f"
                  : "#52c41a",
            }}
          >
            {item.availabilityStatus === "UNAVAILABLE"
              ? `Không khả dụng (${item.conflictCount} trùng lịch)`
              : "Khả dụng"}
          </b>
        </div>
        <div>
          {moment(item.eventStart).format("DD [thg] MM, YYYY")} →{" "}
          {moment(item.eventEnd).format("DD [thg] MM, YYYY")}
        </div>
      </div>
    ),
  };

  return (
    <CardInfo title="Thiết bị" action={[<PlanningAssets />]}>
      <GanttChart
        data={validRows}
        loading={loading}
        config={config}
        defaultViewMode="week" // hiển thị theo tuần
        defaultFocusDate={planning.startAt} // scroll tới đầu planning hiện tại
      />
    </CardInfo>
  );
}
