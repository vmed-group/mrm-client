import {
  Avatar,
  Button,
  Flex,
  Popover,
  Select,
  Skeleton,
  Space,
  Typography,
} from "antd";
import { useAppContext } from "../../contexts/app.context";
import ParticipantRole from "../../constants/ParticipantRole";
import { useEffect, useState } from "react";
import participantService from "../../services/participant.service";
import { IUser } from "@canes/mfe-app-core";
import CardInfo from "../CardInfo";
import { LuMinus } from "react-icons/lu";
import filterOption from "../../utils/filterByOption";
import { usePlanningContext } from "../../contexts/planning.context";

function GetNameAvatar(name: string): string {
  const names = name.split(" ");
  if (names.length > 1) return `${names[0][0]}${names[names.length - 1][0]}`;
  return `${names[0][0]}`;
}

export default function PlanningParticipants() {
  const { users, addAutoAlert } = useAppContext();
  const { planning, onRefresh, loading, edit, toggleEdit } =
    usePlanningContext();

  const [showAll, setShowAll] = useState(false);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [partners, setPartners] = useState<IUser[]>([]);

  const toggleShowAll = () => {
    setShowAll(!showAll);
  };

  const handleRemove = async (id: string) => {
    if (planning === undefined) return;
    try {
      const res = await participantService.remove(planning.id, id);
      if (res.isSuccess) {
        addAutoAlert(res.message, "success");
        onRefresh();
      } else addAutoAlert(res.message, "error");
    } catch (error) {
      console.log(error);
    }
  };

  const handleAdd = async () => {
    if (planning === undefined || userId === undefined) return;
    try {
      const res = await participantService.add(planning.id, userId);
      if (res.isSuccess) {
        addAutoAlert(res.message, "success");
        setUserId(undefined);
        onRefresh();
      } else addAutoAlert(res.message, "error");
    } catch (error) {
      console.log(error);
      addAutoAlert("Lỗi thêm người tham gia", "error");
    }
  };

  const refresh = () => {
    if (users.length === 0 || planning.participants.length === 0) return;
    setPartners(
      users.filter((u) =>
        planning.participants
          .filter((p) => p.isActive === true)
          .filter((p) => p.role === ParticipantRole.PARTNER)
          .map((p) => p.userId)
          .includes(u.id),
      ),
    );
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users, planning]);

  if (loading || users.length === 0)
    return (
      <CardInfo title="Người cộng tác">
        <Skeleton active />
      </CardInfo>
    );

  return (
    <CardInfo
      title="Người cộng tác"
      action={
        edit
          ? [
              <Popover
                trigger="click"
                content={
                  <Flex gap={4} align="center">
                    <Select
                      style={{ minWidth: 180 }}
                      showSearch
                      placeholder="Chọn người cộng tác"
                      filterOption={filterOption}
                      value={userId}
                      onChange={setUserId}
                      options={users
                        .filter(
                          (u) =>
                            !planning?.participants
                              .filter((i) => i.isActive)
                              .map((i) => i.userId)
                              .includes(u.id),
                        )
                        .map((u) => {
                          return {
                            label: u.displayName,
                            value: u.id,
                          };
                        })}
                    />
                    <Button size="small" type="primary" onClick={handleAdd}>
                      Thêm
                    </Button>
                  </Flex>
                }
              >
                <Button size="small" type="link">
                  Thêm mới
                </Button>
              </Popover>,
              <Button size="small" type="link" onClick={toggleEdit}>
                {edit ? "Hủy" : "Sửa"}
              </Button>,
            ]
          : [
              <Button type="link" onClick={toggleEdit}>
                {edit ? "Hủy" : "Sửa"}
              </Button>,
            ]
      }
    >
      <Flex vertical gap={8}>
        {partners.slice(0, showAll ? partners.length : 3).map((p) => (
          <Flex align="center" justify="space-between">
            <Flex gap={4} align="center">
              <Avatar size="small">{GetNameAvatar(p.displayName)}</Avatar>
              <Typography.Text>{p.displayName}</Typography.Text>
            </Flex>
            <Space>
              {edit && (
                <Button
                  size="small"
                  danger
                  icon={<LuMinus />}
                  onClick={() => handleRemove(p.id)}
                />
              )}
            </Space>
          </Flex>
        ))}

        {partners.length > 3 && (
          <Button type="link" size="small" onClick={toggleShowAll}>
            {showAll ? "Thu gọn" : "Xem thêm"}
          </Button>
        )}
      </Flex>
    </CardInfo>
  );
}
