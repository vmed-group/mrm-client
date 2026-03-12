// AssetScheduleGantt.tsx
import moment from "moment";
import AssetScheduleType from "../constants/AssetScheduleType";
import { IAsset } from "../services/asset.service";
import { AssetScheduleModelView } from "../services/assetSchedule.service";
import { IAssetType } from "../services/assetType.service";
import GanttChart, { GanttConfig } from "./GanttChart";

import React, { useMemo } from "react";
import SourceRefId from "./ScheduleRef";
import { Space, Typography } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import config from "../config";

interface Props {
  schedules: AssetScheduleModelView[];
  assets: IAsset[];
  assetTypes: IAssetType[];
  loading?: boolean;
}

// Màu sắc theo loại schedule
const scheduleTypeStyle: Record<AssetScheduleType, React.CSSProperties> = {
  [AssetScheduleType.PLAN]: {
    borderLeftColor: "#faad14",
    background: "#fffbe6",
  },
  [AssetScheduleType.MAINTAIN]: {
    borderLeftColor: "#1677ff",
    background: "#e6f4ff",
  },
  [AssetScheduleType.SOLD]: {
    borderLeftColor: "#ff4d4f",
    background: "#fff1f0",
  },
  // Thêm các type khác nếu có
};

export default function AssetScheduleGantt({
  schedules,
  assets,
  assetTypes,
  loading,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const handOpen = (refId: string, type: AssetScheduleType) => {
    if (refId === undefined) return;
    if (type === AssetScheduleType.PLAN)
      navigate(`/${config.ClientId}/plannings/${refId}`, {
        state: { from: location.pathname },
      });
  };
  // Tạo lookup map để tra cứu O(1) thay vì .find() lặp lại mỗi lần render
  const assetMap = useMemo(
    () => new Map(assets.map((a) => [a.id, a])),
    [assets],
  );
  const assetTypeMap = useMemo(
    () => new Map(assetTypes.map((t) => [t.id, t])),
    [assetTypes],
  );

  const getAssetTypeName = (assetId: string): string => {
    const asset = assetMap.get(assetId);
    if (!asset) return "Thiết bị không xác định";
    const type = assetTypeMap.get(asset.typeId);
    return type?.name ?? asset.description ?? asset.serialNo;
  };

  const getAssetLabel = (assetId: string): React.ReactNode => {
    const asset = assetMap.get(assetId);
    if (!asset) return assetId;

    return (
      <Space>
        <Typography.Text
          copyable={{
            format: "text/plain",
            text: `${asset.description} - ${asset.serialNo}`,
            tooltips: `${asset.description} - ${asset.serialNo}`,
          }}
        />
        <Typography.Text>{asset.description}</Typography.Text>
        <Typography.Text type="secondary">{asset.serialNo}</Typography.Text>
      </Space>
    );
  };

  const ganttConfig: GanttConfig<AssetScheduleModelView> = {
    sidebarLabel: "Loại thiết bị",

    rowMode: "grouped",

    getItemId: (s) => s.id,

    // Nhóm hàng theo AssetType — mỗi loại thiết bị là 1 hàng
    getRowGroup: (s) => ({
      id: s.assetId, // row = từng asset
      label: getAssetLabel(s.assetId), // hiển thị serialNo
      parentId: assetMap.get(s.assetId)?.typeId ?? s.assetId, // group = loại thiết bị
      parentLabel: getAssetTypeName(s.assetId), // tên loại
    }),

    getStartDate: (s) => s.startAt,
    getEndDate: (s) => s.endAt,

    getEventStyle: (s) => ({
      opacity: s.isActive ? 1 : 0.45,
      ...scheduleTypeStyle[s.type],
    }),

    renderEvent: (s) => (
      <>
        <span className="event-name">{s.refName}</span>
        <ScheduleBadge type={s.type} />
        {!s.isPublish && <UnpublishedDot title="Chưa publish" />}
      </>
    ),

    renderTooltip: (s) => {
      return (
        <div style={{ fontSize: 13, lineHeight: 1.7 }}>
          <div>
            <b>{s.refName}</b>
          </div>
          <div>
            <b>Trạng thái:</b> {s.isPublish ? "Đã publish" : "Chưa publish"} ·{" "}
            {s.isActive ? "Đang hoạt động" : "Không hoạt động"}
          </div>
          <div>
            <b>Loại lịch:</b> {scheduleTypeLabel[s.type]}
          </div>
          <div>
            <b>Ngày bắt đầu:</b> {moment(s.startAt).format("DD [thg] MM, YYYY")}
          </div>
          <div>
            <b>Ngày kết thúc:</b> {moment(s.endAt).format("DD [thg] MM, YYYY")}
          </div>
          <div>
            <b>Ref:</b> <SourceRefId refId={s.refId} type={s.type} />
          </div>
        </div>
      );
    },
    onEventDoubleClick: (i) => handOpen(i.refId, i.type),
  };

  return (
    <>
      <GanttChart data={schedules} loading={loading} config={ganttConfig} />
    </>
  );
}

// ─── SUB COMPONENTS ──────────────────────────────────────────────────────────

const scheduleTypeLabel: Record<AssetScheduleType, string> = {
  [AssetScheduleType.PLAN]: "Kế hoạch",
  [AssetScheduleType.MAINTAIN]: "Bảo trì",
  [AssetScheduleType.SOLD]: "Đã bán",
};

const scheduleTypeColor: Record<AssetScheduleType, string> = {
  [AssetScheduleType.PLAN]: "#faad14",
  [AssetScheduleType.MAINTAIN]: "#1677ff",
  [AssetScheduleType.SOLD]: "#ff4d4f",
};

function ScheduleBadge({ type }: { type: AssetScheduleType }) {
  return (
    <span
      style={{
        marginLeft: 6,
        fontSize: 10,
        padding: "1px 5px",
        borderRadius: 4,
        background: scheduleTypeColor[type] + "22",
        color: scheduleTypeColor[type],
        border: `1px solid ${scheduleTypeColor[type]}55`,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {scheduleTypeLabel[type]}
    </span>
  );
}

function UnpublishedDot({ title }: { title: string }) {
  return (
    <span
      title={title}
      style={{
        marginLeft: 4,
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: "#bfbfbf",
        display: "inline-block",
        flexShrink: 0,
      }}
    />
  );
}
