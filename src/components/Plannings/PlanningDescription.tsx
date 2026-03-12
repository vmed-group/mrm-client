import { Skeleton } from "antd";
import { usePlanningContext } from "../../contexts/planning.context";
import CardInfo from "../CardInfo";

export default function PlanningDescription() {
  const { loading, planning } = usePlanningContext();
  return (
    <CardInfo title="Mô tả">
      {!loading ? (
        <div
          dangerouslySetInnerHTML={{
            __html: `${planning.description}`,
          }}
        />
      ) : (
        <Skeleton active />
      )}
    </CardInfo>
  );
}
