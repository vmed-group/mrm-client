/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useRef, useLayoutEffect } from "react";
import dayjs from "dayjs";
import minMax from "dayjs/plugin/minMax";
import isoWeek from "dayjs/plugin/isoWeek";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import styled from "styled-components";
import { Tooltip, Slider, Space, Radio, Button, Spin } from "antd";
import { ZoomInOutlined, ZoomOutOutlined } from "@ant-design/icons";
import { IPlanning } from "../../services/planning.service";
import { useAppContext } from "../../contexts/app.context";

dayjs.extend(minMax);
dayjs.extend(isoWeek);
dayjs.extend(quarterOfYear);

type ViewMode = "day" | "week" | "month" | "quarter";

type Props = {
  data: IPlanning[];
  loading: boolean;
};

const getInitialRange = (mode: ViewMode, centerDate: dayjs.Dayjs = dayjs()) => {
  const chunk = mode === "quarter" || mode === "month" ? 6 : 1;
  return {
    start: centerDate.subtract(chunk, "month").startOf("month"),
    end: centerDate.add(chunk, "month").endOf("month"),
  };
};

const getChunkSize = (mode: ViewMode) => {
  return mode === "quarter" || mode === "month" ? 12 : 3;
};

export default function PlanningDashboard({ data, loading }: Props) {
  const { users } = useAppContext();
  const [unitWidth, setUnitWidth] = useState<number>(150);
  const [viewMode, setViewMode] = useState<ViewMode>("day");

  const [renderRange, setRenderRange] = useState(() => getInitialRange("day"));
  const [scrollTarget, setScrollTarget] = useState<{
    date: dayjs.Dayjs;
    smooth: boolean;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const prevScrollWidth = useRef(0);
  const [isPrepending, setIsPrepending] = useState(false);

  // 1. TÍNH TOÁN QUY MÔ TRỤC THỜI GIAN
  const { startDate, endDate, totalDays, pixelsPerDay } = useMemo(() => {
    let ppd = unitWidth;
    switch (viewMode) {
      case "day":
        ppd = unitWidth;
        break;
      case "week":
        ppd = unitWidth / 7;
        break;
      case "month":
        ppd = unitWidth / 30;
        break;
      case "quarter":
        ppd = unitWidth / 90;
        break;
    }
    const tDays = renderRange.end.diff(renderRange.start, "day") + 1;
    return {
      startDate: renderRange.start,
      endDate: renderRange.end,
      totalDays: tDays,
      pixelsPerDay: ppd,
    };
  }, [renderRange, viewMode, unitWidth]);

  const totalWidth = totalDays * pixelsPerDay;

  // Lấy ngày nằm ở tâm màn hình (tính từ sau cột Sidebar 200px)
  const getCenterDate = () => {
    if (!scrollRef.current) return dayjs();
    const visibleTimelineCenter =
      scrollRef.current.scrollLeft + (scrollRef.current.clientWidth - 200) / 2;
    const centerDays = visibleTimelineCenter / pixelsPerDay;
    return startDate.add(centerDays, "day");
  };

  const handleViewModeChange = (e: any) => {
    const newMode = e.target.value;
    const center = getCenterDate();
    setViewMode(newMode);
    setRenderRange(getInitialRange(newMode, center));
    setScrollTarget({ date: center, smooth: false });
  };

  const goToToday = () => {
    const now = dayjs();
    if (
      now.isBefore(startDate.add(15, "day")) ||
      now.isAfter(endDate.subtract(15, "day"))
    ) {
      setRenderRange(getInitialRange(viewMode, now));
    }
    setScrollTarget({ date: now, smooth: true });
  };

  // 2. XỬ LÝ SỰ KIỆN CUỘN
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    const chunkSize = getChunkSize(viewMode);

    if (scrollWidth - (scrollLeft + clientWidth) < 200) {
      setRenderRange((prev) => ({
        start: prev.start,
        end: prev.end.add(chunkSize, "month").endOf("month"),
      }));
    }

    if (scrollLeft < 100 && !isPrepending) {
      prevScrollWidth.current = scrollWidth;
      setIsPrepending(true);
      setRenderRange((prev) => ({
        start: prev.start.subtract(chunkSize, "month").startOf("month"),
        end: prev.end,
      }));
    }
  };

  // 3. THỰC THI SCROLL & BÙ TRỪ
  useLayoutEffect(() => {
    if (!scrollRef.current) return;

    if (scrollTarget) {
      const offsetDays = scrollTarget.date.diff(startDate, "day", true);
      const targetLeft = offsetDays * pixelsPerDay;
      const visibleWidth = scrollRef.current.clientWidth - 200; // Trừ đi 200px của Sidebar

      scrollRef.current.scrollTo({
        left: targetLeft - visibleWidth / 2,
        behavior: scrollTarget.smooth ? "smooth" : "auto",
      });
      setScrollTarget(null);
      return;
    }

    if (isFirstRender.current && totalWidth > 0) {
      const offsetDays = dayjs().diff(startDate, "day", true);
      const visibleWidth = scrollRef.current.clientWidth - 200;
      scrollRef.current.scrollTo({
        left: offsetDays * pixelsPerDay - visibleWidth / 2,
        behavior: "auto",
      });
      isFirstRender.current = false;
      return;
    }

    if (isPrepending) {
      const newScrollWidth = scrollRef.current.scrollWidth;
      scrollRef.current.scrollLeft += newScrollWidth - prevScrollWidth.current;
      setIsPrepending(false);
    }
  }, [totalWidth, startDate, pixelsPerDay, isPrepending, scrollTarget]);

  // 4. TRÍCH XUẤT OWNER VÀ TẠO HÀNG (ROWS)
  const { processedEvents, rows, totalRows } = useMemo(() => {
    if (!data || data.length === 0)
      return { processedEvents: [], rows: [], totalRows: 0 };

    const ownerRowMap = new Map<string, number>();
    const rowsList: { id: string; name: string }[] = [];
    let currentRowIndex = 0;

    const processed = data.map((item) => {
      // Tìm người có role = 1 (Owner)
      const owner = item.participants?.find((p) => p.role === 1);
      const ownerId = owner ? owner.userId : `unknown_${item.id}`;

      // Render tên: Nếu hệ thống có map tên, bạn thay đoạn này. Tạm thời lấy ID rút gọn
      const ownerName = owner
        ? users.find((x) => x.id === owner.userId)?.displayName ||
          "Không xác định"
        : "Chưa gắn phụ trách";

      if (!ownerRowMap.has(ownerId)) {
        ownerRowMap.set(ownerId, currentRowIndex);
        rowsList.push({ id: ownerId, name: ownerName });
        currentRowIndex++;
      }
      return { ...item, rowIndex: ownerRowMap.get(ownerId) as number };
    });

    return {
      processedEvents: processed,
      rows: rowsList,
      totalRows: currentRowIndex,
    };
  }, [data, users]);

  const canvasHeight = Math.max(400, totalRows * 45 + 50);

  // 5. TẠO LƯỚI VÀ THƯỚC ĐO
  const { ticks, gridCols, gridRows } = useMemo(() => {
    const t = [];
    const gC = [];
    let current = startDate;
    let index = 0;

    // Lưới dọc và thước đo
    while (current.isBefore(endDate) || current.isSame(endDate, "day")) {
      let tickDays = 1;
      let title = "";
      let subTitle = "";
      let isHighlight = false;

      if (viewMode === "day") {
        tickDays = 1;
        title = current.format("DD");
        isHighlight = current.date() === 1;
        if (isHighlight) subTitle = current.format("MM/YYYY");
        current = current.add(1, "day");
      } else if (viewMode === "week") {
        const endOfWeek = current.endOf("isoWeek");
        tickDays =
          (endOfWeek.isAfter(endDate) ? endDate : endOfWeek).diff(
            current,
            "day",
          ) + 1;
        title = `Tuần ${current.isoWeek()}`;
        subTitle = current.format("MM/YYYY");
        current = current.add(1, "week").startOf("isoWeek");
      } else if (viewMode === "month") {
        const endOfMonth = current.endOf("month");
        tickDays =
          (endOfMonth.isAfter(endDate) ? endDate : endOfMonth).diff(
            current,
            "day",
          ) + 1;
        title = current.format("MM/YYYY");
        current = current.add(1, "month").startOf("month");
      } else if (viewMode === "quarter") {
        const endOfQuarter = current.endOf("quarter");
        tickDays =
          (endOfQuarter.isAfter(endDate) ? endDate : endOfQuarter).diff(
            current,
            "day",
          ) + 1;
        title = `Quý ${current.quarter()}`;
        subTitle = current.format("YYYY");
        current = current.add(1, "quarter").startOf("quarter");
      }

      const exactWidth = tickDays * pixelsPerDay;
      t.push(
        <DayTick
          key={`tick-${index}`}
          className={isHighlight ? "highlight" : ""}
          style={{ width: exactWidth, minWidth: exactWidth }}
        >
          <span className="tick-title">{title}</span>
          {subTitle && <div className="tick-sub">{subTitle}</div>}
        </DayTick>,
      );
      gC.push(
        <GridCol
          key={`grid-c-${index}`}
          style={{ width: exactWidth, minWidth: exactWidth }}
        />,
      );
      index++;
    }

    // Lưới ngang (đồng bộ với chiều cao hàng là 45px)
    const gR = [];
    for (let i = 0; i < totalRows; i++) {
      gR.push(
        <GridRowLine
          key={`grid-r-${i}`}
          style={{ top: 15 + i * 45, height: 45 }}
        />,
      );
    }

    return { ticks: t, gridCols: gC, gridRows: gR };
  }, [startDate, endDate, viewMode, pixelsPerDay, totalRows]);

  const renderCurrentTimeLine = () => {
    const now = dayjs();
    if (now.isBefore(startDate) || now.isAfter(endDate.add(1, "day")))
      return null;
    return (
      <CurrentTimeLine
        style={{ left: now.diff(startDate, "day", true) * pixelsPerDay }}
      />
    );
  };

  const renderEvents = () => {
    return processedEvents.map((item) => {
      const start = dayjs(item.startAt);
      const end = dayjs(item.endAt);
      if (end.isBefore(startDate) || start.isAfter(endDate)) return null;

      const offsetDays = start.diff(startDate, "day", true);
      const durationDays = end.diff(start, "day", true);

      return (
        <Tooltip title={`${item.name} - ${item.description}`} key={item.id}>
          <EventBlock
            style={{
              left: offsetDays * pixelsPerDay,
              width: durationDays * pixelsPerDay,
              top: 15 + item.rowIndex * 45,
            }}
          >
            <span className="event-name">{item.name}</span>
            <span className="event-budget">
              {Math.round(item.budget / 1000)}k
            </span>
          </EventBlock>
        </Tooltip>
      );
    });
  };

  return (
    <Container>
      <Toolbar>
        <Space size="large">
          {loading && <Spin />}
          <Button type="primary" onClick={goToToday}>
            Hôm nay
          </Button>
          <Radio.Group
            value={viewMode}
            onChange={handleViewModeChange}
            buttonStyle="solid"
          >
            <Radio.Button value="day">Ngày</Radio.Button>
            <Radio.Button value="week">Tuần</Radio.Button>
            <Radio.Button value="month">Tháng</Radio.Button>
            <Radio.Button value="quarter">Quý</Radio.Button>
          </Radio.Group>
          <Space>
            <ZoomOutOutlined style={{ color: "#8c8c8c" }} />
            <Slider
              min={30}
              max={300}
              value={unitWidth}
              onChange={setUnitWidth}
              style={{ width: 150, margin: "0 8px" }}
              tooltip={{ formatter: (v) => `Zoom: ${v}px` }}
            />
            <ZoomInOutlined style={{ color: "#8c8c8c" }} />
          </Space>
        </Space>
      </Toolbar>

      <TimelineWrapper>
        {/* SCROLL CHÍNH BAO GỒM CẢ X LẪN Y */}
        <ScrollContainer ref={scrollRef} onScroll={handleScroll}>
          <GridTable>
            {/* DÒNG TIÊU ĐỀ (STICKY TOP) */}
            <GridHeaderRow>
              <SidebarCorner>Người phụ trách</SidebarCorner>
              <TimelineHeader style={{ width: totalWidth }}>
                {ticks}
              </TimelineHeader>
            </GridHeaderRow>

            {/* KHU VỰC THÂN GỒM SIDEBAR VÀ TIMELINE */}
            <GridBodyRow>
              <SidebarBody style={{ height: canvasHeight }}>
                {rows.map((row, idx) => (
                  <SidebarCell key={row.id} style={{ top: 15 + idx * 45 }}>
                    <div className="user-info">{row.name}</div>
                  </SidebarCell>
                ))}
              </SidebarBody>

              <TimelineBody style={{ width: totalWidth, height: canvasHeight }}>
                <GridBackground>
                  <div className="cols">{gridCols}</div>
                  <div className="rows">{gridRows}</div>
                </GridBackground>
                {renderCurrentTimeLine()}
                {renderEvents()}
              </TimelineBody>
            </GridBodyRow>
          </GridTable>
        </ScrollContainer>
      </TimelineWrapper>
    </Container>
  );
}

// --- STYLED COMPONENTS ---

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8px;
`;

const TimelineWrapper = styled.div`
  --primary-blue: #1677ff;
  --light-blue-bg: #e6f4ff;
  --border-color: #f0f0f0;

  width: 100%;
  max-width: 100%;
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
`;

const ScrollContainer = styled.div`
  width: 100%;
  height: 500px; /* Đặt chiều cao tĩnh để xuất hiện thanh cuộn dọc */
  overflow-x: auto;
  overflow-y: auto;
  position: relative;
  background: #fdfdfd;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  &::-webkit-scrollbar-thumb {
    background: #d9d9d9;
    border-radius: 4px;
  }
`;

const GridTable = styled.div`
  display: flex;
  flex-direction: column;
  width: max-content; /* Ép bảng dãn theo nội dung bên trong */
  min-width: 100%;
`;

const GridHeaderRow = styled.div`
  display: flex;
  position: sticky;
  top: 0;
  z-index: 20; /* Luôn nổi lên trên GridBodyRow */
  background: #fafafa;
  border-bottom: 1px solid var(--border-color);
  height: 45px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
`;

const SidebarCorner = styled.div`
  width: 200px;
  flex-shrink: 0;
  position: sticky;
  left: 0;
  z-index: 30; /* Góc trên cùng bên trái - Phải nổi lên cao nhất */
  background: #fafafa;
  border-right: 1px solid var(--border-color);
  padding: 0 12px;
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #262626;
  font-size: 13px;
`;

const TimelineHeader = styled.div`
  display: flex;
`;

const GridBodyRow = styled.div`
  display: flex;
  position: relative;
`;

const SidebarBody = styled.div`
  width: 200px;
  flex-shrink: 0;
  position: sticky;
  left: 0;
  z-index: 10; /* Nổi lên trên TimelineBody khi cuộn ngang */
  background: #fff;
  border-right: 1px solid var(--border-color);
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.03);
`;

const SidebarCell = styled.div`
  position: absolute;
  width: 100%;
  height: 45px; /* Chiều cao khớp chuẩn với GridCanvas */
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-bottom: 1px solid transparent;

  .user-info {
    font-size: 13px;
    font-weight: 500;
    color: #595959;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const TimelineBody = styled.div`
  position: relative;
`;

const DayTick = styled.div`
  border-right: 1px dotted #e8e8e8;
  padding: 8px;
  font-size: 12px;
  color: #595959;
  text-align: left;
  user-select: none;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  white-space: nowrap;

  .tick-title {
    font-weight: 500;
  }
  .tick-sub {
    font-size: 10px;
    color: #8c8c8c;
  }
  &.highlight {
    border-left: 2px solid var(--primary-blue);
    background: rgba(22, 119, 255, 0.05);
    .tick-title {
      color: var(--primary-blue);
      font-weight: bold;
    }
  }
`;

const GridBackground = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;

  .cols {
    display: flex;
    position: absolute;
    top: 0;
    bottom: 0;
    width: 100%;
  }
  .rows {
    position: absolute;
    top: 0;
    width: 100%;
    height: 100%;
  }
`;

const GridCol = styled.div`
  height: 100%;
  border-right: 1px dashed #f0f0f0;
`;

const GridRowLine = styled.div`
  position: absolute;
  width: 100%;
  border-bottom: 1px solid #f5f5f5; /* Đường dóng ngang mờ giữa các hàng */
`;

const CurrentTimeLine = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background-color: #ff4d4f;
  z-index: 5;
  pointer-events: none;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background-color: #ff4d4f;
  }
`;

const EventBlock = styled.div`
  position: absolute;
  height: 36px;
  background: var(--light-blue-bg);
  border: 1px solid var(--primary-blue);
  border-left: 4px solid var(--primary-blue);
  border-radius: 4px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition:
    box-shadow 0.2s,
    filter 0.2s;
  z-index: 2;

  .event-name {
    font-size: 13px;
    font-weight: 600;
    color: #003a8c;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .event-budget {
    margin-left: 8px;
    font-size: 11px;
    color: var(--primary-blue);
    opacity: 0.8;
    white-space: nowrap;
  }

  &:hover {
    z-index: 10;
    box-shadow: 0 4px 12px rgba(22, 119, 255, 0.2);
    filter: brightness(0.98);
  }
`;
