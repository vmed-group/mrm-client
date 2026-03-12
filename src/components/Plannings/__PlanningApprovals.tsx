import { useEffect, useState } from "react";
import {
  Button,
  Flex,
  Input,
  Modal,
  Popconfirm,
  Skeleton,
  Space,
  Typography,
} from "antd";
import approvalService, { IApproval } from "../../services/approval.service";
import { useAppContext } from "../../contexts/app.context";
import PlanningApprovalStatus, {
  GetPlanningApprovalStatusName,
} from "../../constants/PlanningApprovalStatus";
import CardInfo from "../CardInfo";
import moment from "moment";
import styled from "styled-components";
import { usePlanningContext } from "../../contexts/planning.context";
import { ApiResponse } from "../../services/config.service";

export default function PlanningApprovals() {
  const { addAutoAlert } = useAppContext();
  const { planning, onRefresh, loading, setLoading } = usePlanningContext();

  const [enable, setEnable] = useState(false);
  const [open, setOpen] = useState(false);

  const [content, setContent] = useState<string | undefined>(undefined);

  const [showAll, setShowAll] = useState(false);

  const toggle = () => {
    setContent(undefined);
    setOpen(!open);
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
  };

  const handleCreate = async () => {
    if (planning.id === "" || content === undefined) return;
    setLoading(true);
    try {
      const res = await approvalService.create(planning.id, content);
      if (res.data) {
        toggle();
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    if (planning === undefined) return setEnable(false);
    if (
      planning.approvals.find(
        (x) =>
          x.status === PlanningApprovalStatus.APPROVE ||
          x.status === PlanningApprovalStatus.NEW,
      ) !== undefined
    )
      return setEnable(false);
    setEnable(true);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planning]);

  if (loading)
    return (
      <CardInfo title="Phê duyệt">
        <Skeleton active />
      </CardInfo>
    );
  return (
    <CardInfo
      title="Phê duyệt"
      action={[
        <Space>
          {planning.approvals.filter(
            (x) =>
              x.status === PlanningApprovalStatus.APPROVE ||
              x.status === PlanningApprovalStatus.NEW,
          ).length === 0 && (
            <Button
              type="link"
              size="small"
              disabled={!enable}
              onClick={toggle}
            >
              Tạo mới
            </Button>
          )}

          {!enable &&
            planning.approvals.filter(
              (x) =>
                x.status === PlanningApprovalStatus.APPROVE ||
                x.status === PlanningApprovalStatus.NEW,
            ).length > 0 && (
              <ApprovalCancel planningId={planning.id} onRefresh={onRefresh} />
            )}
        </Space>,
      ]}
    >
      {enable && (
        <Modal
          title="Trình phê duyệt"
          open={open}
          loading={loading}
          onCancel={toggle}
          onOk={handleCreate}
          closable
          okText="Lưu"
          cancelText="Hủy"
        >
          <Input.TextArea
            placeholder="Nội dung trình duyệt"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </Modal>
      )}
      <Flex vertical gap={8}>
        {planning.approvals
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .slice(0, showAll ? planning.approvals.length : 3)
          .map((item) => (
            <Styled.ApprovalCardItem key={item.id}>
              <ApprovalAction
                planningId={planning.id}
                data={item}
                onRefresh={onRefresh}
              />
            </Styled.ApprovalCardItem>
          ))}
        {planning.approvals.length > 3 && (
          <Button type="link" size="small" onClick={toggleShowAll}>
            {showAll ? "Thu gọn" : "Xem thêm"}
          </Button>
        )}
      </Flex>
    </CardInfo>
  );
}

type Props = {
  planningId: string;
  data: IApproval;
  onRefresh: () => void;
};
function ApprovalAction({ planningId, data, onRefresh }: Props) {
  const { addAutoAlert } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<string | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [approve, setApprove] = useState(false);

  const toggle = (type: boolean) => {
    setApprove(type);
    setContent(undefined);
    setOpen(!open);
  };

  const handleApprove = async () => {
    setLoading(true);
    if (approve === false && content === undefined) return;
    try {
      let res: ApiResponse<boolean>;
      if (approve)
        res = await approvalService.approve(planningId, content ?? "");
      else res = await approvalService.reject(planningId, content ?? "");
      if (res.data) {
        toggle(false);
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Flex align="center" justify="space-between">
        <Typography.Text type="secondary">
          {moment(data.createdAt).format("DD [thg] MM, YYYY")}
        </Typography.Text>
        <Typography.Text
          type={
            data.status === PlanningApprovalStatus.APPROVE
              ? "success"
              : "secondary"
          }
        >
          {GetPlanningApprovalStatusName(data.status)}
        </Typography.Text>
      </Flex>
      <Typography.Text>{data.content}</Typography.Text>

      {data.status === PlanningApprovalStatus.NEW && (
        <Space>
          <Button
            color="green"
            type="primary"
            size="small"
            disabled={data.status !== PlanningApprovalStatus.NEW}
            onClick={() => toggle(true)}
          >
            Phê duyệt
          </Button>
          <Button
            danger
            size="small"
            disabled={data.status !== PlanningApprovalStatus.NEW}
            onClick={() => toggle(false)}
          >
            Từ chối
          </Button>
        </Space>
      )}
      <Modal
        title={approve ? "Phê duyệt" : "Từ chối"}
        open={open}
        loading={loading}
        onCancel={() => toggle(false)}
        onOk={handleApprove}
        closable
        okText="Lưu"
        cancelText="Hủy"
      >
        <Input.TextArea
          placeholder="Nội dung"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </Modal>
    </>
  );
}

function ApprovalCancel({
  planningId,
  onRefresh,
}: {
  planningId: string;
  onRefresh: () => void;
}) {
  const { addAutoAlert } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const toggle = () => {
    setOpen(!open);
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      const res = await approvalService.cancel(planningId);
      if (res.data) {
        toggle();
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <Space>
        <Popconfirm
          title="Bạn có chắc chắn muốn hủy phê duyệt?"
          onConfirm={handleCancel}
        >
          <Button danger size="small" disabled={loading} loading={loading}>
            Hủy phê duyệt
          </Button>
        </Popconfirm>
      </Space>
    </>
  );
}

const Styled = {
  ApprovalCardItem: styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 4px;
    border-top: 1px solid #f2f2f2;
    &:first-child {
      border-top: none;
    }
  `,
};
