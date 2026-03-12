import { useEffect, useState } from "react";
import { usePlanningContext } from "../../contexts/planning.context";
import { Button, Drawer, Flex, Popover, Select, Typography } from "antd";
import { useAppContext } from "../../contexts/app.context";
import planningService, {
  AssetAvailabilityModel,
} from "../../services/planning.service";
import filterOption from "../../utils/filterByOption";
import styled from "styled-components";
import { LuMinus } from "react-icons/lu";
import PlanningApprovalStatus from "../../constants/PlanningApprovalStatus";

type AssetModelView = AssetAvailabilityModel & {
  categoryName: string;
};

export default function PlanningAssets() {
  const { metaData, addAutoAlert } = useAppContext();
  const {
    loading,
    planning,
    assetsAvailability,
    edit,
    approvalStatus,
    toggleEdit,
    onRefresh,
  } = usePlanningContext();

  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);

  const [assetLoading, setAssetLoading] = useState(false);
  const [assets, setAssets] = useState<AssetModelView[]>([]);
  const [assetId, setAssetId] = useState<string | undefined>(undefined);

  const toggleOpen = () => {
    setOpen((pre) => !pre);
  };

  const handleAdd = async () => {
    if (planning === undefined || assetId === undefined) return;
    setAssetLoading(true);
    try {
      const res = await planningService.addAsset(planning.id, assetId);
      if (res.data) {
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setAssetLoading(false);
    }
  };

  const handleRemove = async (id: string) => {
    if (planning === undefined) return;
    setAssetLoading(true);
    try {
      const res = await planningService.removeAsset(planning.id, id);
      if (res.data) {
        onRefresh();
      }
      addAutoAlert(res.message, res.isSuccess ? "success" : "error");
    } catch (error) {
      console.log(error);
    } finally {
      setAssetLoading(false);
    }
  };

  const refresh = async () => {
    if (planning.id === "") return setAvailable(false);
    setAvailable(true);
    setAssetLoading(true);
    try {
      setAssets(
        assetsAvailability.map((item): AssetModelView => {
          return {
            ...item,
            categoryName:
              metaData.assetTypes.find((x) => x.id === item.typeId)?.name ??
              "Không xác định",
          };
        }),
      );
    } catch (error) {
      console.log(error);
    } finally {
      setAssetLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetsAvailability, metaData.assetTypes]);

  return (
    <>
      {available && (
        <Button size="small" type="link" onClick={toggleOpen}>
          Chi tiết
        </Button>
      )}

      {available && (
        <Drawer
          title="Thiết bị"
          open={open}
          onClose={toggleOpen}
          extra={
            approvalStatus === PlanningApprovalStatus.INVALID
              ? [
                  <Button size="small" type="primary" onClick={toggleEdit}>
                    {edit ? "Hủy" : "Sửa"}
                  </Button>,
                ]
              : []
          }
        >
          <Popover
            trigger="click"
            content={
              <Flex gap={4} align="center">
                <Select
                  style={{ minWidth: 180 }}
                  showSearch
                  placeholder="Chọn thiết bị"
                  filterOption={filterOption}
                  options={metaData.assets.map((item) => {
                    return {
                      label: item.serialNo,
                      value: item.id,
                    };
                  })}
                  onChange={(value) => setAssetId(value)}
                />
                <Button
                  disabled={loading || assetLoading}
                  size="small"
                  type="primary"
                  onClick={handleAdd}
                >
                  Thêm
                </Button>
              </Flex>
            }
          >
            <Button size="small" type="link">
              Thêm mới
            </Button>
          </Popover>

          <Flex vertical gap={8}>
            {assets.map((item) => (
              <Styled.Item>
                <Typography.Text>
                  <Typography.Text type="secondary">Tên: </Typography.Text>
                  {item.categoryName}
                </Typography.Text>
                <Typography.Text>
                  <Typography.Text type="secondary"></Typography.Text>
                  {item.description}
                </Typography.Text>
                <Typography.Text>
                  <Typography.Text type="secondary">Serial: </Typography.Text>
                  {item.serialNo}
                </Typography.Text>
                {edit && (
                  <Button
                    disabled={loading || assetLoading}
                    size="small"
                    danger
                    icon={<LuMinus />}
                    onClick={() => handleRemove(item.id)}
                  />
                )}
              </Styled.Item>
            ))}
          </Flex>
        </Drawer>
      )}
    </>
  );
}

const Styled = {
  Item: styled.div`
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    border-top: 1px solid #f2f2f2;
    padding: 4px 0;
    &:first-child {
      border-top: none;
    }
  `,
};
