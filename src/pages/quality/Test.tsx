import { useState } from "react";
import styled from "styled-components";

export default function TestLayout() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showPopup, setShowPopup] = useState(false);

  return (
    <Container>
      {/* 1. HEADER & ACTIONS */}
      <Header>
        <TitleGroup>
          <Title>Kế hoạch tháng 3</Title>
          <StatusBadge>Đã phê duyệt</StatusBadge>
        </TitleGroup>

        <ButtonGroup>
          <Button>Hủy phê duyệt</Button>
          <Button>Export/In</Button>
          <Button onClick={() => setShowPopup(true)}>Nhập liệu nâng cao</Button>
          <PrimaryButton>Cập nhật kế hoạch</PrimaryButton>
        </ButtonGroup>
      </Header>

      {/* 2. THÔNG TIN CHUNG */}
      <InfoCard>
        <InfoGrid>
          <div>
            <Label>Ngày bắt đầu:</Label> 15/03/2026
          </div>
          <div>
            <Label>Ngày kết thúc:</Label> 21/03/2026
          </div>
          <div>
            <Label>Chi phí dự kiến:</Label> 10.000.000 đ
          </div>
          <div>
            <Label>Chịu trách nhiệm:</Label> Trần Đức Hoàng
          </div>
        </InfoGrid>
      </InfoCard>

      {/* 3. KHU VỰC TABS */}
      <TabsSection>
        <TabList>
          <TabButton
            $active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
          >
            Tổng quan (Mô tả & Nhân sự)
          </TabButton>
          <TabButton
            $active={activeTab === "logs"}
            onClick={() => setActiveTab("logs")}
          >
            Nhật ký & Phản hồi
          </TabButton>
        </TabList>

        <Grid2Col>
          {activeTab === "overview" ? (
            <>
              <Card>Card Mô tả kế hoạch...</Card>
              <Card>Card Người cộng tác...</Card>
            </>
          ) : (
            <>
              <Card>
                <CardTitle>System Logs</CardTitle>
                <LogList>
                  <li>- 10:03 AM: Cập nhật thiết bị</li>
                  <li>- 09:00 AM: Đã phê duyệt</li>
                </LogList>
              </Card>
              <Card>
                <CardTitle>Feedback Logs</CardTitle>
                <p style={{ fontSize: "14px", color: "#6b7280" }}>
                  Chưa có phản hồi nào...
                </p>
              </Card>
            </>
          )}
        </Grid2Col>
      </TabsSection>

      {/* 4. TIMELINE VÀ THIẾT BỊ */}
      <TimelineSection>
        <TimelineHeader>
          <CardTitle>Phân bổ thiết bị theo kế hoạch</CardTitle>
          <TextLink>Sửa danh sách thiết bị</TextLink>
        </TimelineHeader>
        <TimelinePlaceholder>
          [Gantt Chart Component: Hệ thống sẽ dựa vào Kế hoạch để lên lịch cho
          Thiết bị]
        </TimelinePlaceholder>
      </TimelineSection>

      {/* POPUP NHẬP LIỆU */}
      {showPopup && (
        <Overlay>
          <Popup>
            <CardTitle style={{ marginBottom: "16px" }}>
              Nhập liệu bổ sung
            </CardTitle>
            <Input placeholder="Nhập dữ liệu..." />
            <ButtonGroup
              style={{ justifyContent: "flex-end", marginTop: "16px" }}
            >
              <Button onClick={() => setShowPopup(false)}>Hủy</Button>
              <PrimaryButton>Lưu lại</PrimaryButton>
            </ButtonGroup>
          </Popup>
        </Overlay>
      )}
    </Container>
  );
}

// --- STYLED COMPONENTS ---

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f9fafb;
  padding: 24px;
  font-family: sans-serif;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: bold;
  color: #1f2937;
  margin: 0;
`;

const StatusBadge = styled.span`
  background-color: #dcfce7;
  color: #15803d;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 600;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button`
  padding: 8px 16px;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    background-color: #f9fafb;
  }
`;

const PrimaryButton = styled(Button)`
  background-color: #2563eb;
  color: white;
  border: none;
  &:hover {
    background-color: #1d4ed8;
  }
`;

const InfoCard = styled.div`
  background-color: white;
  padding: 16px;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  margin-bottom: 24px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  font-size: 14px;
`;

const Label = styled.span`
  color: #6b7280;
`;

const TabsSection = styled.div`
  margin-bottom: 24px;
`;

const TabList = styled.div`
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 16px;
`;

const TabButton = styled.button<{ $active?: boolean }>`
  padding: 8px 16px;
  font-weight: 500;
  background: none;
  border: none;
  border-bottom: 2px solid
    ${(props) => (props.$active ? "#2563eb" : "transparent")};
  color: ${(props) => (props.$active ? "#2563eb" : "#6b7280")};
  cursor: pointer;
`;

const Grid2Col = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

const Card = styled.div`
  background-color: white;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
`;

const CardTitle = styled.h3`
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const LogList = styled.ul`
  font-size: 14px;
  color: #4b5563;
  list-style: none;
  padding: 0;
  margin: 0;
`;

const TimelineSection = styled(Card)`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 400px;
`;

const TimelineHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const TextLink = styled.button`
  color: #2563eb;
  font-size: 14px;
  background: none;
  border: none;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
`;

const TimelinePlaceholder = styled.div`
  flex: 1;
  background-color: #f3f4f6;
  border: 1px dashed #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: #6b7280;
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Popup = styled.div`
  background-color: white;
  padding: 24px;
  border-radius: 8px;
  width: 500px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid #d1d5db;
  padding: 8px;
  border-radius: 4px;
  box-sizing: border-box;
`;
