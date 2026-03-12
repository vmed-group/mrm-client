import { Button, ButtonProps, Popconfirm } from "antd";
import { useAppContext } from "../contexts/app.context";
import { PromiseResponse } from "../services/config.service";
import { useState } from "react";

type Props = {
  size?: "small" | "middle" | "large";
  label?: string;
  buttonProps?: ButtonProps;
  confirmed?: boolean;
  onClick: () => PromiseResponse<boolean>;
  onSuccess: () => void;
};

export default function ActionButton({
  size = "middle",
  label = "Action",
  buttonProps,
  confirmed = false,
  onClick,
  onSuccess,
}: Props) {
  const { addAutoAlert } = useAppContext();

  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const res = await onClick();
      if (res.isSuccess) {
        addAutoAlert(res.message, "success");
      } else {
        addAutoAlert(res.message, "error");
      }
      onSuccess();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {confirmed ? (
        <Popconfirm
          disabled={loading}
          title="Vui lòng xác nhận thao tác này?"
          onConfirm={handleSubmit}
          okText="Có"
          cancelText="Không"
        >
          <Button {...buttonProps} size={size} danger loading={loading}>
            {label}
          </Button>
        </Popconfirm>
      ) : (
        <Button
          {...buttonProps}
          loading={loading}
          size={size}
          onClick={handleSubmit}
        >
          {label}
        </Button>
      )}
    </>
  );
}
