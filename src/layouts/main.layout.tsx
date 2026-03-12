import { Button, Flex, Typography } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { useAppContext } from "../contexts/app.context";
import config from "../config";
import AutoAlert from "../components/AutoAlert";
import { useEffect, useRef } from "react";

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);

  const { screenInfo, setScreenInfo } = useAppContext();

  // Fix DOM của Parent (App Shell)
  useEffect(() => {
    if (rootRef.current) {
      const parentElement = rootRef.current.closest(
        "main.bg-background.relative.w-full",
      );
      if (parentElement) {
        parentElement.classList.add("min-w-0");
      }
      return () => {
        if (parentElement) {
          // parentElement.style.minWidth = "";
        }
      };
    }
  }, []);

  // Reset screenInfo mỗi khi pathname thay đổi
  // → đảm bảo page mới luôn set lại đúng title/onBack, không bị dùng lại state cũ
  useEffect(() => {
    setScreenInfo(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleGoHome = () => {
    navigate(`/${config.ClientId}`);
  };

  // Ưu tiên: state.from (dynamic, do màn hình trước truyền) > onBack (static fallback)
  const fromPath = (location.state as { from?: string } | null)?.from;

  const handleBack = () => {
    if (fromPath) {
      // Xóa state khi quay về để màn hình đích không thấy from cũ
      navigate(fromPath, { state: null });
    } else if (screenInfo?.onBack) {
      navigate(`/${config.ClientId}/${screenInfo.onBack}`, { state: null });
    }
  };

  const showBack = !!(fromPath || screenInfo?.onBack);

  return (
    <Flex
      ref={rootRef}
      vertical
      gap={8}
      flex={1}
      style={{ paddingBottom: "8px" }}
    >
      <AutoAlert />
      <Flex align="center" gap={8} justify="space-between">
        <Flex align="center" gap={3}>
          {showBack && (
            <Button
              type="text"
              icon={<LuArrowLeft />}
              shape="circle"
              onClick={handleBack}
            />
          )}
          {screenInfo?.goHome && (
            <Button
              type="text"
              icon={<LuArrowLeft />}
              shape="circle"
              onClick={handleGoHome}
            />
          )}
          <Typography.Title level={5}>{screenInfo?.title}</Typography.Title>
        </Flex>
        {screenInfo?.action && <Flex>{screenInfo.action}</Flex>}
      </Flex>
      <Outlet />
    </Flex>
  );
}
