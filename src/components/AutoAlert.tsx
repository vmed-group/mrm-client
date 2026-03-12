import { useEffect, useState } from "react";
import { useAppContext } from "../contexts/app.context"; // Nhớ trỏ đúng file
import styled, { keyframes, css } from "styled-components";
import { LuX } from "react-icons/lu";

export type AutoAlertType = "success" | "info" | "warning" | "error";

// --- CHILD COMPONENT: Xử lý riêng từng Alert ---
const AlertItem = ({
  id,
  message,
  type,
  duration = 3000,
  debug,
  onRemove,
}: {
  id: string;
  message: string;
  type: AutoAlertType;
  duration?: number;
  debug?: boolean;
  onRemove: (id: string) => void;
}) => {
  const [isClosing, setIsClosing] = useState(false);

  // Hàm kích hoạt đóng
  const handleStartClose = () => {
    if (isClosing) return; // Chặn spam click
    setIsClosing(true); // Bắt đầu animation CSS slideOut
  };

  // SỬ DỤNG useEffect ĐỂ XÓA DỮ LIỆU
  // Logic: Khi isClosing = true -> Đợi 300ms (bằng thời gian animation) -> Gọi onRemove
  useEffect(() => {
    let timeout: number;
    if (isClosing) {
      timeout = window.setTimeout(() => {
        onRemove(id);
      }, 300); // 300ms phải khớp với CSS animation duration
    }
    return () => clearTimeout(timeout);
  }, [isClosing, id, onRemove]);

  return (
    <ItemContainer
      $duration={duration}
      $type={type}
      $isClosing={isClosing}
      // Bỏ onAnimationEnd ở Container đi để tránh lỗi logic
      $debug={debug}
      onMouseEnter={(e) => {
        // Tạm dừng progress bar khi hover (UX)
        const progressBar = e.currentTarget.querySelector(
          ".progress-bar",
        ) as HTMLElement;
        if (progressBar) progressBar.style.animationPlayState = "paused";
      }}
      onMouseLeave={(e) => {
        const progressBar = e.currentTarget.querySelector(
          ".progress-bar",
        ) as HTMLElement;
        if (progressBar) progressBar.style.animationPlayState = "running";
      }}
    >
      <ContentWrapper>
        <span>{message}</span>
        <CloseButton onClick={handleStartClose}>
          <LuX size={16} />
        </CloseButton>
      </ContentWrapper>

      <ProgressTrack>
        <ProgressBar
          key={id}
          $duration={duration}
          $type={type}
          $debug={debug}
          // Khi thanh progress chạy xong -> Gọi hàm đóng
          onAnimationEnd={(e) => {
            e.stopPropagation();
            if (!debug) handleStartClose();
          }}
        />
      </ProgressTrack>
    </ItemContainer>
  );
};

// --- MAIN COMPONENT ---
export default function AutoAlertList() {
  const { autoAlerts, removeAutoAlert } = useAppContext();

  // Component này chỉ là container, không cần điều kiện if (!open)
  return (
    <ListContainer>
      {autoAlerts.map((alert) => (
        <AlertItem
          key={alert.id}
          id={alert.id}
          message={alert.message}
          type={alert.type}
          duration={alert.duration}
          debug={alert.debug}
          onRemove={removeAutoAlert}
        />
      ))}
    </ListContainer>
  );
}

// --- STYLES & ANIMATIONS ---

const slideIn = keyframes`
  from { opacity: 0; transform: translateX(100%); max-height: 0; margin-bottom: 0; }
  to { opacity: 1; transform: translateX(0); max-height: 100px; margin-bottom: 12px; }
`;

const slideOut = keyframes`
  0% { opacity: 1; transform: translateX(0); max-height: 100px; margin-bottom: 12px; }
  100% { opacity: 0; transform: translateX(100%); max-height: 0; margin-bottom: 0; padding: 0; border: 0; }
`;

const shrinkWidth = keyframes`
  from { width: 100%; }
  to { width: 0%; }
`;

const ListContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  pointer-events: none; /* Click xuyên qua vùng trống */
`;

const ItemContainer = styled.div<{
  $duration: number;
  $type: string;
  $isClosing: boolean;
  $debug?: boolean;
}>`
  pointer-events: auto;
  position: relative;
  width: 320px;
  background: white;
  border-radius: 6px;
  border: 1px solid;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-family: sans-serif;
  margin-bottom: 12px;

  /* Animation Logic */
  animation: ${({ $isClosing, $duration }) =>
    $isClosing
      ? css`
          ${slideOut} ${$duration / 1000}s cubic-bezier(0.4, 0, 0.2, 1) forwards
        `
      : css`
          ${slideIn} ${$duration / 1000}s cubic-bezier(0.4, 0, 0.2, 1) forwards
        `};

  /* Đặt tên để JS nhận diện */
  animation-name: ${({ $isClosing }) => ($isClosing ? "slideOut" : "slideIn")};

  ${({ $type }) => {
    switch ($type) {
      case "success":
        return `background: #f6ffed; border-color: #b7eb8f; color: #389e0d;`;
      case "warning":
        return `background: #fffbe6; border-color: #ffe58f; color: #d48806;`;
      case "error":
        return `background: #fff1f0; border-color: #ffa39e; color: #cf1322;`;
      default:
        return `background: #e6f7ff; border-color: #91d5ff; color: #096dd9;`;
    }
  }}

  /* Pause on Hover (chỉ khi không debug) */
  &:hover .progress-bar {
    animation-play-state: paused;
  }
`;

const ContentWrapper = styled.div`
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const ProgressTrack = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: rgba(0, 0, 0, 0.06);
`;

const ProgressBar = styled.div.attrs({ className: "progress-bar" })<{
  $duration: number;
  $type: string;
  $debug?: boolean;
}>`
  height: 100%;
  width: 100%;

  /* Nếu debug bật -> tắt animation (giữ nguyên 100%) */
  animation: ${({ $debug, $duration }) =>
    $debug
      ? "none"
      : css`
          ${shrinkWidth} ${$duration}ms linear forwards
        `};

  background: ${({ $type }) => {
    switch ($type) {
      case "success":
        return "#52c41a";
      case "warning":
        return "#faad14";
      case "error":
        return "#ff4d4f";
      default:
        return "#1890ff";
    }
  }};
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  color: inherit;
  opacity: 0.5;
  padding: 0;
  margin-left: 12px;
  display: flex;
  &:hover {
    opacity: 1;
  }
`;
