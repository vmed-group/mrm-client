import { PropsWithChildren } from "react";
import { useAppContext } from "../../contexts/app.context";
import { Col, Row } from "antd";
import PlanningInformation from "../../components/Plannings/Information";
import styled from "styled-components";
import PlanningContextProvider from "../../contexts/planning.context";
import PlanningLoader from "../../components/Plannings/PlanningLoader";
import PlanningDescription from "../../components/Plannings/PlanningDescription";
import PlanningParticipants from "../../components/Plannings/PlanningParticipants";
import PlanningAssetAvailability from "../../components/Plannings/PlanningAssetAvailability";
import PlanningHeader from "../../components/Plannings/PlanningHeader";

function PlanningWrapContext({ children }: PropsWithChildren) {
  return <PlanningContextProvider>{children}</PlanningContextProvider>;
}

export default function Planning() {
  const { deviceType } = useAppContext();
  const isMobile = deviceType === "mobile";

  return (
    <PlanningWrapContext>
      <PlanningLoader />
      <Styled.Wrap>
        <Row gutter={[8, 8]}>
          <Col span={24}>
            <PlanningHeader />
          </Col>
          <Col span={24}>
            <PlanningInformation />
          </Col>

          <Col span={isMobile ? 24 : 12}>
            <Row gutter={[8, 8]}>
              <Col span={24}>
                <PlanningDescription />
              </Col>
            </Row>
          </Col>

          <Col span={isMobile ? 24 : 12}>
            <Row gutter={[8, 8]}>
              <Col span={24}>
                <PlanningParticipants />
              </Col>
            </Row>
          </Col>

          <Col span={24}>
            <PlanningAssetAvailability />
          </Col>
        </Row>
      </Styled.Wrap>
    </PlanningWrapContext>
  );
}

const Styled = {
  Wrap: styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: 8px;
  `,
};
