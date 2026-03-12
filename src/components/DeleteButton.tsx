import { Button, ButtonProps, Popconfirm } from "antd";
import { useAppContext } from "../contexts/app.context";
import { PromiseResponse } from "../services/config.service";
import { useState } from "react";
import { LuTrash } from "react-icons/lu";

type Props = {
  size?: "small" | "middle" | "large";
  label?: string;
  confirmed?: boolean;
  buttonProps?: ButtonProps;
  onDelete: () => PromiseResponse<boolean>;
  onSuccess: () => void;
};

export default function DeleteButton({
  size = "middle",
  label = "Xóa",
  confirmed = false,
  buttonProps,
  onDelete,
  onSuccess,
}: Props) {
  const { addAutoAlert } = useAppContext();

  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const res = await onDelete();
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
          title="Bạn có chắc chắn muốn xóa không?"
          onConfirm={handleDelete}
          okText="Có"
          cancelText="Không"
        >
          <Button
            {...buttonProps}
            icon={buttonProps?.icon ?? <LuTrash />}
            size={size}
            danger
            loading={loading}
          >
            {label}
          </Button>
        </Popconfirm>
      ) : (
        <Button
          {...buttonProps}
          icon={buttonProps?.icon ?? <LuTrash />}
          size={size}
          danger
          onClick={handleDelete}
          loading={loading}
        >
          {label}
        </Button>
      )}
    </>
  );
}
