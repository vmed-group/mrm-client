import { IPlanning } from "../../services/planning.service";

export type DetailProps = {
  loading?: boolean;
  planning: IPlanning | undefined;
  edit?: boolean;
  toggleEdit: (enable?: boolean | React.MouseEvent) => void;
  onRefresh: () => void;
};
