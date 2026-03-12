// GanttChart.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  useState,
  useMemo,
  useRef,
  useLayoutEffect,
  useCallback,
  useEffect,
} from "react";
import dayjs from "dayjs";
import minMax from "dayjs/plugin/minMax";
import isoWeek from "dayjs/plugin/isoWeek";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import styled from "styled-components";
import { Slider, Space, Radio, Button } from "antd";
import { ZoomInOutlined, ZoomOutOutlined } from "@ant-design/icons";
import { useMouseTooltip } from "../utils/useMouseTooltip";

dayjs.extend(minMax);
dayjs.extend(isoWeek);
dayjs.extend(quarterOfYear);

type ViewMode = "day" | "week" | "month" | "quarter";

// ─── ROW GROUP DESCRIPTOR ─────────────────────────────────────────────────────
export interface RowGroupDescriptor {
  id: string;
  label: string | React.ReactNode;
  parentId?: string;
  parentLabel?: string;
}

// ─── CONFIG ───────────────────────────────────────────────────────────────────
export interface GanttConfig<T> {
  sidebarLabel?: string;
  rowMode?: "flat" | "grouped";
  getRowGroup: (item: T) => RowGroupDescriptor;
  getStartDate: (item: T) => dayjs.Dayjs | string | Date;
  getEndDate: (item: T) => dayjs.Dayjs | string | Date;
  getItemId: (item: T) => string;
  renderEvent?: (item: T) => React.ReactNode;
  renderTooltip?: (item: T) => React.ReactNode;
  renderDetail?: (item: T) => React.ReactNode;
  getEventStyle?: (item: T) => React.CSSProperties;
  onEventClick?: (item: T, e: React.MouseEvent) => void;
  onEventDoubleClick?: (item: T, e: React.MouseEvent) => void;
}

// ─── LOAD MORE ────────────────────────────────────────────────────────────────
export interface LoadMoreParams {
  start: dayjs.Dayjs;
  end: dayjs.Dayjs;
}

// ─── PROPS ────────────────────────────────────────────────────────────────────
export interface GanttChartProps<T> {
  data: T[];
  loading?: boolean;
  config: GanttConfig<T>;
  defaultViewMode?: ViewMode;
  defaultFocusDate?: dayjs.Dayjs | string | Date;
  onLoadMore?: (params: LoadMoreParams) => Promise<void> | void;
}

// ─── INTERNAL ROW TYPES ───────────────────────────────────────────────────────
interface FlatRow {
  kind: "item";
  id: string;
  label: string | React.ReactNode;
  parentId?: string;
}

interface GroupHeaderRow {
  kind: "group";
  id: string;
  label: string | React.ReactNode;
}

type SidebarRow = FlatRow | GroupHeaderRow;

type DateRange = { start: dayjs.Dayjs; end: dayjs.Dayjs };

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const toDayjs = (d: dayjs.Dayjs | string | Date): dayjs.Dayjs =>
  dayjs.isDayjs(d) ? d : dayjs(d);

const getInitialRange = (
  mode: ViewMode,
  centerDate: dayjs.Dayjs = dayjs(),
): DateRange => {
  const chunk = mode === "quarter" || mode === "month" ? 6 : 1;
  return {
    start: centerDate.subtract(chunk, "month").startOf("month"),
    end: centerDate.add(chunk, "month").endOf("month"),
  };
};

const getChunkSize = (mode: ViewMode) =>
  mode === "quarter" || mode === "month" ? 12 : 3;

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function GanttChart<T>({
  data,
  loading,
  config,
  defaultViewMode = "day",
  defaultFocusDate,
  onLoadMore,
}: GanttChartProps<T>) {
  const {
    sidebarLabel = "Nhóm",
    rowMode = "flat",
    getRowGroup,
    getStartDate,
    getEndDate,
    getItemId,
    renderEvent,
    renderTooltip,
    renderDetail,
    getEventStyle,
    onEventClick,
    onEventDoubleClick,
  } = config;

  const focusDate = defaultFocusDate ? toDayjs(defaultFocusDate) : dayjs();

  const [unitWidth, setUnitWidth] = useState<number>(150);
  const [viewMode, setViewMode] = useState<ViewMode>(defaultViewMode);
  const [renderRange, setRenderRange] = useState<DateRange>(() =>
    getInitialRange(defaultViewMode, focusDate),
  );
  const [scrollTarget, setScrollTarget] = useState<{
    date: dayjs.Dayjs;
    smooth: boolean;
  } | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set(),
  );
  const [isPrepending, setIsPrepending] = useState(false);

  // ── Detail popup state ───────────────────────────────────────────────────────
  const [activeDetail, setActiveDetail] = useState<{
    item: T;
    x: number;
    y: number;
  } | null>(null);
  const detailPopupRef = useRef<HTMLDivElement>(null);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const prevScrollWidth = useRef(0);
  const isLoadingMore = useRef(false);

  // ── Keep onLoadMore always fresh — tránh stale closure ──────────────────────
  const onLoadMoreRef = useRef(onLoadMore);
  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  // ── Close detail popup on outside click ─────────────────────────────────────
  useEffect(() => {
    if (!activeDetail) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        detailPopupRef.current &&
        !detailPopupRef.current.contains(e.target as Node)
      ) {
        setActiveDetail(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [activeDetail]);

  // ── Keep renderRange always fresh trong async callbacks ─────────────────────
  const renderRangeRef = useRef(renderRange);
  useEffect(() => {
    renderRangeRef.current = renderRange;
  }, [renderRange]);

  const { show, move, hide, TooltipPortal } = useMouseTooltip();

  // ─── TRIGGER LOAD MORE ──────────────────────────────────────────────────────
  // Nhận currentRange tường minh thay vì đọc từ closure
  // → tránh stale renderRange khi gọi sau await hoặc batched state updates
  const triggerLoadMore = useCallback(
    async (
      newStart: dayjs.Dayjs,
      newEnd: dayjs.Dayjs,
      currentRange: DateRange,
    ) => {
      if (!onLoadMoreRef.current || isLoadingMore.current) return;

      const missingRanges: LoadMoreParams[] = [];

      if (newStart.isBefore(currentRange.start)) {
        missingRanges.push({
          start: newStart,
          end: currentRange.start.subtract(1, "day"),
        });
      }

      if (newEnd.isAfter(currentRange.end)) {
        missingRanges.push({
          start: currentRange.end.add(1, "day"),
          end: newEnd,
        });
      }

      if (missingRanges.length === 0) return;

      isLoadingMore.current = true;
      try {
        await Promise.all(
          missingRanges.map((range) => onLoadMoreRef.current!(range)),
        );
      } finally {
        isLoadingMore.current = false;
      }
    },
    [], // deps rỗng — không bao giờ stale nhờ ref
  );

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  // ─── 1. TIMELINE SCALE ──────────────────────────────────────────────────────
  const { startDate, endDate, totalDays, pixelsPerDay } = useMemo(() => {
    let ppd = unitWidth;
    if (viewMode === "week") ppd = unitWidth / 7;
    else if (viewMode === "month") ppd = unitWidth / 30;
    else if (viewMode === "quarter") ppd = unitWidth / 90;

    const tDays = renderRange.end.diff(renderRange.start, "day") + 1;
    return {
      startDate: renderRange.start,
      endDate: renderRange.end,
      totalDays: tDays,
      pixelsPerDay: ppd,
    };
  }, [renderRange, viewMode, unitWidth]);

  const totalWidth = totalDays * pixelsPerDay;

  const getCenterDate = useCallback(() => {
    if (!scrollRef.current) return dayjs();
    const visibleCenter =
      scrollRef.current.scrollLeft + (scrollRef.current.clientWidth - 200) / 2;
    // Đọc startDate từ renderRangeRef để luôn fresh trong async context
    return renderRangeRef.current.start.add(
      visibleCenter / pixelsPerDay,
      "day",
    );
  }, [pixelsPerDay]);

  // ─── 2. VIEW MODE CHANGE ────────────────────────────────────────────────────
  const handleViewModeChange = async (e: any) => {
    const newMode = e.target.value as ViewMode;
    const center = getCenterDate();
    const newRange = getInitialRange(newMode, center);
    const currentRange = renderRangeRef.current;

    // Tính missing range dựa trên currentRange snapshot — không bị stale
    await triggerLoadMore(newRange.start, newRange.end, currentRange);

    setViewMode(newMode);
    setRenderRange(newRange); // dùng lại newRange đã tính — nhất quán
    setScrollTarget({ date: center, smooth: false });
  };

  // ─── 3. ZOOM CHANGE ─────────────────────────────────────────────────────────
  const handleZoomChange = async (newUnitWidth: number) => {
    // Chỉ trigger load khi zoom out (viewport rộng hơn → có thể lộ vùng chưa load)
    if (newUnitWidth < unitWidth && scrollRef.current) {
      const visibleDays = scrollRef.current.clientWidth / (newUnitWidth || 1);
      const center = getCenterDate();
      const newStart = center.subtract(visibleDays, "day").startOf("day");
      const newEnd = center.add(visibleDays, "day").endOf("day");
      const currentRange = renderRangeRef.current;

      const needExpand =
        newStart.isBefore(currentRange.start) ||
        newEnd.isAfter(currentRange.end);

      if (needExpand) {
        const expandedStart = dayjs.min(newStart, currentRange.start)!;
        const expandedEnd = dayjs.max(newEnd, currentRange.end)!;
        await triggerLoadMore(expandedStart, expandedEnd, currentRange);
        setRenderRange({ start: expandedStart, end: expandedEnd });
      }
    }

    setUnitWidth(newUnitWidth);
  };

  const goToFocus = () => {
    if (
      focusDate.isBefore(startDate.add(15, "day")) ||
      focusDate.isAfter(endDate.subtract(15, "day"))
    ) {
      setRenderRange(getInitialRange(viewMode, focusDate));
    }
    setScrollTarget({ date: focusDate, smooth: true });
  };

  // ─── 4. INFINITE SCROLL ─────────────────────────────────────────────────────
  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    const chunkSize = getChunkSize(viewMode);
    const currentRange = renderRangeRef.current;

    // Scroll sang phải → mở rộng về tương lai
    if (scrollWidth - (scrollLeft + clientWidth) < 200) {
      const newEnd = currentRange.end.add(chunkSize, "month").endOf("month");
      await triggerLoadMore(currentRange.start, newEnd, currentRange);
      setRenderRange((prev) => ({
        start: prev.start,
        end: prev.end.add(chunkSize, "month").endOf("month"),
      }));
    }

    // Scroll sang trái → mở rộng về quá khứ
    if (scrollLeft < 100 && !isPrepending) {
      const newStart = currentRange.start
        .subtract(chunkSize, "month")
        .startOf("month");
      await triggerLoadMore(newStart, currentRange.end, currentRange);
      prevScrollWidth.current = scrollWidth;
      setIsPrepending(true);
      setRenderRange((prev) => ({
        start: prev.start.subtract(chunkSize, "month").startOf("month"),
        end: prev.end,
      }));
    }
  };

  // ─── 5. SCROLL EXECUTION ────────────────────────────────────────────────────
  useLayoutEffect(() => {
    if (!scrollRef.current) return;

    if (scrollTarget) {
      const offsetDays = scrollTarget.date.diff(startDate, "day", true);
      const visibleWidth = scrollRef.current.clientWidth - 200;
      scrollRef.current.scrollTo({
        left: offsetDays * pixelsPerDay - visibleWidth / 2,
        behavior: scrollTarget.smooth ? "smooth" : "auto",
      });
      setScrollTarget(null);
      return;
    }

    if (isFirstRender.current && totalWidth > 0) {
      const offsetDays = focusDate.diff(startDate, "day", true);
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

  // ─── 6. BUILD SIDEBAR ROWS ──────────────────────────────────────────────────
  const { sidebarRows, itemRowIndexMap, processedItems } = useMemo(() => {
    if (!data || data.length === 0)
      return {
        sidebarRows: [] as SidebarRow[],
        itemRowIndexMap: new Map<string, number>(),
        processedItems: [] as { item: T; itemId: string }[],
      };

    if (rowMode === "flat") {
      const rowMap = new Map<string, number>();
      const rows: SidebarRow[] = [];
      const processed: { item: T; itemId: string }[] = [];
      let idx = 0;

      data.forEach((item) => {
        const { id, label } = getRowGroup(item);
        if (!rowMap.has(id)) {
          rowMap.set(id, idx);
          rows.push({ kind: "item", id, label });
          idx++;
        }
        processed.push({ item, itemId: getItemId(item) });
      });

      const itemRowIndex = new Map<string, number>();
      data.forEach((item) => {
        const { id } = getRowGroup(item);
        itemRowIndex.set(getItemId(item), rowMap.get(id)!);
      });

      return {
        sidebarRows: rows,
        itemRowIndexMap: itemRowIndex,
        processedItems: processed,
      };
    } else {
      const groupOrder: string[] = [];
      const groupLabels = new Map<string, string | React.ReactNode>();
      const groupItems = new Map<
        string,
        { id: string; label: string | React.ReactNode }[]
      >();
      const seenItemRows = new Set<string>();

      data.forEach((item) => {
        const { id, label, parentId, parentLabel } = getRowGroup(item);
        const gId = parentId ?? "__ungrouped__";
        const gLabel = parentLabel ?? "Khác";

        if (!groupLabels.has(gId)) {
          groupOrder.push(gId);
          groupLabels.set(gId, gLabel);
          groupItems.set(gId, []);
        }
        if (!seenItemRows.has(id)) {
          seenItemRows.add(id);
          groupItems.get(gId)!.push({ id, label });
        }
      });

      const rows: SidebarRow[] = [];
      const rowIndexByItemRowId = new Map<string, number>();
      let idx = 0;

      groupOrder.forEach((gId) => {
        rows.push({ kind: "group", id: gId, label: groupLabels.get(gId)! });
        idx++;

        if (!collapsedGroups.has(gId)) {
          groupItems.get(gId)!.forEach(({ id, label }) => {
            rowIndexByItemRowId.set(id, idx);
            rows.push({ kind: "item", id, label, parentId: gId });
            idx++;
          });
        }
      });

      const itemRowIndex = new Map<string, number>();
      data.forEach((item) => {
        const { id } = getRowGroup(item);
        const rIdx = rowIndexByItemRowId.get(id);
        if (rIdx !== undefined) {
          itemRowIndex.set(getItemId(item), rIdx);
        }
      });

      const processed = data.map((item) => ({ item, itemId: getItemId(item) }));

      return {
        sidebarRows: rows,
        itemRowIndexMap: itemRowIndex,
        processedItems: processed,
      };
    }
  }, [data, rowMode, getRowGroup, getItemId, collapsedGroups]);

  const totalRows = sidebarRows.length;
  const canvasHeight = Math.max(400, totalRows * 45 + 50);

  // ─── 7. TICKS + GRID ────────────────────────────────────────────────────────
  const { ticks, gridCols, gridRows } = useMemo(() => {
    const t: React.ReactNode[] = [];
    const gC: React.ReactNode[] = [];
    let current = startDate;
    let i = 0;

    while (current.isBefore(endDate) || current.isSame(endDate, "day")) {
      let tickDays = 1;
      let title = "";
      let subTitle = "";
      let isHighlight = false;

      if (viewMode === "day") {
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
        const endOfQ = current.endOf("quarter");
        tickDays =
          (endOfQ.isAfter(endDate) ? endDate : endOfQ).diff(current, "day") + 1;
        title = `Quý ${current.quarter()}`;
        subTitle = current.format("YYYY");
        current = current.add(1, "quarter").startOf("quarter");
      }

      const w = tickDays * pixelsPerDay;
      t.push(
        <DayTick
          key={`tick-${i}`}
          className={isHighlight ? "highlight" : ""}
          style={{ width: w, minWidth: w }}
        >
          <span className="tick-title">{title}</span>
          {subTitle && <div className="tick-sub">{subTitle}</div>}
        </DayTick>,
      );
      gC.push(<GridCol key={`gc-${i}`} style={{ width: w, minWidth: w }} />);
      i++;
    }

    const gR = Array.from({ length: totalRows }, (_, r) => {
      const row = sidebarRows[r];
      const isGroupHeader = row?.kind === "group";
      return (
        <GridRowLine
          key={`gr-${r}`}
          style={{ top: r * 45, height: 45 }}
          className={isGroupHeader ? "group-header-row" : ""}
        />
      );
    });

    return { ticks: t, gridCols: gC, gridRows: gR };
  }, [startDate, endDate, viewMode, pixelsPerDay, totalRows, sidebarRows]);

  // ─── 8. CURRENT TIME LINE ───────────────────────────────────────────────────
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

  // ─── 9. RENDER EVENTS ───────────────────────────────────────────────────────
  const renderEvents = () =>
    processedItems.map(({ item, itemId }) => {
      const rowIndex = itemRowIndexMap.get(itemId);
      if (rowIndex === undefined) return null;

      const start = toDayjs(getStartDate(item));
      const end = toDayjs(getEndDate(item));
      if (end.isBefore(startDate) || start.isAfter(endDate)) return null;

      const offsetDays = start.diff(startDate, "day", true);
      const durationDays = end.diff(start, "day", true);

      const eventStyle: React.CSSProperties = {
        left: offsetDays * pixelsPerDay,
        width: durationDays * pixelsPerDay,
        top: rowIndex * 45 + 4,
        ...(getEventStyle ? getEventStyle(item) : {}),
      };

      const tooltipContent = renderTooltip ? renderTooltip(item) : itemId;
      const eventContent = renderEvent ? (
        renderEvent(item)
      ) : (
        <span className="event-name">{itemId}</span>
      );

      const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Dùng timer để phân biệt single vs double click
        if (clickTimerRef.current) return;
        clickTimerRef.current = setTimeout(() => {
          clickTimerRef.current = null;
          // Single click: hiện detail popup
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setActiveDetail({
            item,
            x: rect.left + rect.width / 2,
            y: rect.bottom + 8,
          });
          hide();
          onEventClick?.(item, e);
        }, 200);
      };

      const handleDoubleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Hủy single-click timer khi double click
        if (clickTimerRef.current) {
          clearTimeout(clickTimerRef.current);
          clickTimerRef.current = null;
        }
        setActiveDetail(null);
        onEventDoubleClick?.(item, e);
      };

      return (
        <EventBlock
          key={itemId}
          style={eventStyle}
          onMouseEnter={(e) => {
            if (!activeDetail) show(e, tooltipContent);
          }}
          onMouseMove={(e) => {
            if (!activeDetail) move(e);
          }}
          onMouseLeave={() => {
            if (!activeDetail) hide();
          }}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
        >
          {eventContent}
        </EventBlock>
      );
    });

  // ─── 10. RENDER SIDEBAR ─────────────────────────────────────────────────────
  const renderSidebarRows = () =>
    sidebarRows.map((row, idx) => {
      if (row.kind === "group") {
        const isCollapsed = collapsedGroups.has(row.id);
        return (
          <SidebarGroupHeader
            key={`group-${row.id}`}
            style={{ top: idx * 45 }}
            onClick={() => toggleGroup(row.id)}
          >
            <span className="toggle-icon">{isCollapsed ? "▶" : "▼"}</span>
            <span className="group-label">{row.label}</span>
          </SidebarGroupHeader>
        );
      }

      return (
        <SidebarCell
          key={`item-${row.id}`}
          style={{ top: idx * 45 }}
          className={row.parentId ? "child-item" : ""}
        >
          <div className="user-info">{row.label}</div>
        </SidebarCell>
      );
    });

  // ─── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <Container>
      <Toolbar>
        <Space size="large">
          <Button loading={loading} type="primary" onClick={goToFocus}>
            Về giữa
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
              onChange={handleZoomChange}
              style={{ width: 150, margin: "0 8px" }}
              tooltip={{ formatter: (v) => `Zoom: ${v}px` }}
            />
            <ZoomInOutlined style={{ color: "#8c8c8c" }} />
          </Space>
        </Space>
      </Toolbar>

      <TimelineWrapper>
        <ScrollContainer ref={scrollRef} onScroll={handleScroll}>
          <GridTable>
            <GridHeaderRow>
              <SidebarCorner>{sidebarLabel}</SidebarCorner>
              <TimelineHeader style={{ width: totalWidth }}>
                {ticks}
              </TimelineHeader>
            </GridHeaderRow>

            <GridBodyRow>
              <SidebarBody style={{ height: canvasHeight }}>
                {renderSidebarRows()}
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

      <TooltipPortal />

      {/* ── Detail Popup ── */}
      {activeDetail && (
        <DetailPopup
          ref={detailPopupRef}
          style={{
            position: "fixed",
            left: activeDetail.x,
            top: activeDetail.y,
            transform: "translateX(-50%)",
          }}
        >
          <DetailPopupHeader>
            <span>Chi tiết</span>
            <CloseButton onClick={() => setActiveDetail(null)}>✕</CloseButton>
          </DetailPopupHeader>
          <DetailPopupBody>
            {renderDetail ? (
              renderDetail(activeDetail.item)
            ) : (
              <span style={{ color: "#595959", fontSize: 13 }}>
                Không có nội dung chi tiết.
              </span>
            )}
          </DetailPopupBody>
        </DetailPopup>
      )}
    </Container>
  );
}

// ─── STYLED COMPONENTS ───────────────────────────────────────────────────────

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
    border-left: 2px solid #1677ff;
    background: rgba(22, 119, 255, 0.05);
    .tick-title {
      color: #1677ff;
      font-weight: bold;
    }
  }
`;

const GridCol = styled.div`
  height: 100%;
  border-right: 1px dashed #f0f0f0;
`;

const GridRowLine = styled.div`
  position: absolute;
  width: 100%;
  border-bottom: 1px solid #f5f5f5;
  &.group-header-row {
    background: rgba(245, 247, 250, 0.7);
    border-bottom: 1px solid #d0d7de;
  }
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
  background: #e6f4ff;
  border: 1px solid #1677ff;
  border-left: 4px solid #1677ff;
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
    color: #1677ff;
    opacity: 0.8;
    white-space: nowrap;
  }
  &:hover {
    z-index: 10;
    box-shadow: 0 4px 12px rgba(22, 119, 255, 0.2);
    filter: brightness(0.98);
  }
`;

const SidebarCorner = styled.div`
  width: 200px;
  flex-shrink: 0;
  position: sticky;
  left: 0;
  z-index: 30;
  background: #fafafa;
  border-right: 1px solid #f0f0f0;
  padding: 0 12px;
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #262626;
  font-size: 13px;
`;

const SidebarGroupHeader = styled.div`
  position: absolute;
  width: 100%;
  height: 45px;
  display: flex;
  align-items: center;
  padding: 0 8px 0 12px;
  gap: 6px;
  background: #f5f7fa;
  border-bottom: 1px solid #d0d7de;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;

  &:hover {
    background: #eaecf0;
  }
  .toggle-icon {
    font-size: 10px;
    color: #57606a;
    flex-shrink: 0;
  }
  .group-label {
    font-size: 13px;
    font-weight: 600;
    color: #24292f;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const SidebarCell = styled.div`
  position: absolute;
  width: 100%;
  height: 45px;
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
  &.child-item {
    padding-left: 14px;
    .user-info {
      font-weight: 400;
      color: #8c8c8c;
    }
  }
`;

const TimelineHeader = styled.div`
  display: flex;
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

const TimelineBody = styled.div`
  position: relative;
`;

const SidebarBody = styled.div`
  width: 200px;
  flex-shrink: 0;
  position: sticky;
  left: 0;
  z-index: 10;
  background: #fff;
  border-right: 1px solid #f0f0f0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.03);
`;

const GridHeaderRow = styled.div`
  display: flex;
  position: sticky;
  top: 0;
  z-index: 20;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
  height: 45px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
`;

const GridBodyRow = styled.div`
  display: flex;
  position: relative;
`;

const GridTable = styled.div`
  display: flex;
  flex-direction: column;
  width: max-content;
  min-width: 100%;
`;

const ScrollContainer = styled.div`
  width: 100%;
  max-height: 500px;
  height: 100%;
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

const TimelineWrapper = styled.div`
  width: 100%;
  max-width: 100%;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
`;

// ─── DETAIL POPUP ─────────────────────────────────────────────────────────────

const DetailPopup = styled.div`
  z-index: 1000;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  min-width: 260px;
  max-width: 380px;
  overflow: hidden;
`;

const DetailPopupHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
  font-weight: 600;
  font-size: 13px;
  color: #262626;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #8c8c8c;
  font-size: 14px;
  padding: 0 2px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition:
    color 0.15s,
    background 0.15s;

  &:hover {
    color: #262626;
    background: #f0f0f0;
  }
`;

const DetailPopupBody = styled.div`
  padding: 12px 14px;
  font-size: 13px;
  color: #595959;
  max-height: 320px;
  overflow-y: auto;
`;
