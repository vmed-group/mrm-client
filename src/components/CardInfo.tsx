import { Typography } from "antd";
import { PropsWithChildren } from "react";
import styled from "styled-components";

type Props = PropsWithChildren & {
  title?: string;
  action?: React.ReactNode[];
};

export default function CardInfo({ title, action, children }: Props) {
  return (
    <Styled.Wrap>
      {(title || action) && (
        <Styled.Header>
          <Styled.Title>{title}</Styled.Title>
          <Styled.Action>{action}</Styled.Action>
        </Styled.Header>
      )}
      <Styled.Content>{children}</Styled.Content>
    </Styled.Wrap>
  );
}

const Styled = {
  Wrap: styled.div`
    display: flex;
    flex-flow: column nowrap;
    gap: 4px;
    width: 100%;
    height: auto;
    background: #ffffff;
    border: 1px solid #f1f5f9; /* Slate-100 */
    border-radius: 8px;
    padding: 8px;
    transition: all 0.2s ease-in-out;
    display: flex;
    flex-direction: column;
    cursor: pointer;

    &:hover {
      border-color: #b0c2d9; /* Slate-200 */
      transform: translateY(-2px);
      box-shadow: 0 10px 20px -10px rgba(0, 0, 0, 0.04);
      background: #dbdddf;
    }
  `,
  Title: styled(Typography.Text)`
    font-weight: 600;
    font-size: 16px;
    line-height: 24px;
    color: #000000;
  `,
  Header: styled.div`
    display: flex;
    flex-flow: row nowrap;
    justify-content: space-between;
    align-content: center;
    align-items: center;
    margin-bottom: 8px;
  `,
  Action: styled.div`
    display: flex;
    flex-flow: row nowrap;
    gap: 8px;
  `,
  Content: styled.div`
    display: flex;
    flex-flow: column nowrap;
    gap: 8px;
  `,
};
