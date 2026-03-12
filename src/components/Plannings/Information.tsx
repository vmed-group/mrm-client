import { Descriptions, Skeleton, Typography } from "antd";
import { useAppContext } from "../../contexts/app.context";
import formatVNMoney from "../../utils/formatVNMoney";
import ParticipantRole from "../../constants/ParticipantRole";
import moment from "moment";
import CardInfo from "../CardInfo";
import PlanningUpdate from "./PlanningUpdate";
import { usePlanningContext } from "../../contexts/planning.context";

export default function PlanningInformation() {
  const { loading: loadingUsers, users } = useAppContext();
  const { loading, planning } = usePlanningContext();

  if (loading || loadingUsers)
    return (
      <CardInfo title="Thông tin chi tiết">
        <Skeleton active />
      </CardInfo>
    );

  return (
    <CardInfo title="Thông tin chi tiết" action={[<PlanningUpdate />]}>
      <Descriptions
        size="small"
        layout="horizontal"
        items={[
          {
            label: "Ngày bắt đầu",
            children: (
              <Typography.Text>
                {planning !== undefined
                  ? moment(planning.startAt).format("DD [thg] MM, YYYY")
                  : "Chưa có thông tin"}
              </Typography.Text>
            ),
          },
          {
            label: "Ngày kết thúc",
            children: (
              <Typography.Text>
                {planning !== undefined
                  ? moment(planning.endAt).format("DD [thg] MM, YYYY")
                  : "Chưa có thông tin"}
              </Typography.Text>
            ),
          },
          {
            label: "Chi phí dự kiến",
            children: (
              <Typography.Text>
                {planning !== undefined
                  ? formatVNMoney(planning.budget)
                  : "Chưa có thông tin"}
              </Typography.Text>
            ),
          },

          {
            label: "Chịu trách nhiệm bởi",
            children: (
              <Typography.Text>
                {planning !== undefined
                  ? users.find(
                      (u) =>
                        u.id ===
                        planning?.participants.find(
                          (x) => x.role === ParticipantRole.OWNER,
                        )?.userId,
                    )?.displayName
                  : "Chưa có thông tin"}
              </Typography.Text>
            ),
          },
          {
            label: "Người cập nhật",
            children: (
              <Typography.Text>
                {planning !== undefined
                  ? users.find((u) => u.id === planning?.updatedBy)?.displayName
                  : "Chưa có thông tin"}
              </Typography.Text>
            ),
          },
          {
            label: "Cập nhật lúc",
            children: (
              <Typography.Text>
                {moment(planning?.updatedAt).format("DD [thg] MM, YYYY HH:mm")}
              </Typography.Text>
            ),
          },
        ]}
      />
    </CardInfo>
  );
}
