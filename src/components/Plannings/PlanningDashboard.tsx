// PlanningDashboard.tsx  ← Chỉ còn là thin wrapper
import { PlanningViewModel } from "../../services/planning.service";
import { useAppContext } from "../../contexts/app.context";
import GanttChart, { GanttConfig, LoadMoreParams } from "../GanttChart";

export default function PlanningDashboard({
  data,
  loading,
  onLoadMore,
}: {
  data: PlanningViewModel[];
  loading: boolean;
  onLoadMore?: (params: LoadMoreParams) => Promise<void> | void;
}) {
  const { users } = useAppContext();

  const planningConfig: GanttConfig<PlanningViewModel> = {
    sidebarLabel: "Người phụ trách",

    getItemId: (item) => item.id,

    getRowGroup: (item) => {
      const id = item.ownerId ?? `unknown_${item.id}`;
      const label =
        users.find((u) => u.id === item.ownerId)?.displayName ??
        "Không xác định";
      return { id, label };
    },

    getStartDate: (item) => item.startAt,
    getEndDate: (item) => item.endAt,

    renderEvent: (item) => (
      <>
        <span className="event-name">{item.name}</span>
        <span className="event-budget">{Math.round(item.budget / 1000)}k</span>
      </>
    ),

    renderTooltip: (item) => {
      const description = `${item.name} - ${item?.description ?? "-"}`
        .split(" ")
        .slice(0, 20)
        .join(" ");
      return description + (description.length > 20 ? "..." : "");
    },
  };

  return (
    <GanttChart
      data={data}
      loading={loading}
      config={planningConfig}
      onLoadMore={onLoadMore}
    />
  );
}
