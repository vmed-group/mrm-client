import { Button, Flex, Skeleton, Space, Tooltip, Typography } from "antd";
import { usePlanningContext } from "../../contexts/planning.context";
import { LuPen } from "react-icons/lu";
import PlanningApprovals from "./PlanningApprovals";
import PlanningApprovalStatus, {
  GetPlanningApprovalStatusName,
} from "../../constants/PlanningApprovalStatus";
import styled from "styled-components";

export default function PlanningHeader() {
  const { loading, planning, approvalStatus, toggleEdit } =
    usePlanningContext();

  return (
    <Flex gap={8} justify="space-between" wrap>
      {loading ? (
        <Skeleton.Input active size="small" />
      ) : (
        <Space>
          <Tooltip title={planning.name}>
            <Typography.Title level={4}>
              {planning.name.slice(0, 160)}
            </Typography.Title>
          </Tooltip>
          <StatusBadge
            $isApproved={approvalStatus === PlanningApprovalStatus.APPROVE}
          >
            {approvalStatus !== PlanningApprovalStatus.INVALID &&
              GetPlanningApprovalStatusName(approvalStatus)}
          </StatusBadge>
        </Space>
      )}

      {loading ? (
        <Space>
          <Skeleton.Button active size="small" />
          <Skeleton.Button active size="small" />
          <Skeleton.Button active size="small" />
        </Space>
      ) : (
        <Space>
          <PlanningApprovals />
          <Button icon={<LuPen />} onClick={toggleEdit}>
            Sửa kế hoạch
          </Button>
        </Space>
      )}
    </Flex>
  );
}

const StatusBadge = styled.span<{ $isApproved: boolean }>`
  background-color: ${({ $isApproved }) =>
    $isApproved ? "#dcfce7" : "#f9fafb"};
  color: ${({ $isApproved }) => ($isApproved ? "#15803d" : "#6b7280")};
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 600;
`;
