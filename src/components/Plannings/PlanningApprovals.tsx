import { useEffect, useState } from "react";
import { usePlanningContext } from "../../contexts/planning.context";
import PlanningApprovalStatus from "../../constants/PlanningApprovalStatus";
import { Button } from "antd";

export default function PlanningApprovals() {
  const { planning } = usePlanningContext();
  const [available, setAvailable] = useState(false);
  const [approved, setApproved] = useState(false);

  const refresh = () => {
    if (planning.id === "") return setAvailable(false);
    setAvailable(true);
    setApproved(
      planning.approvals.find(
        (x) => x.status === PlanningApprovalStatus.APPROVE,
      ) !== undefined,
    );
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planning]);

  return (
    <>
      {available && (
        <>
          {approved ? (
            <Button danger>Huỷ phê duyệt</Button>
          ) : (
            <Button>Trình phê duyệt</Button>
          )}
        </>
      )}
    </>
  );
}
