import { RemoveTones } from "@canes/mfe-app-core";

export default function filterOption(
  input: string,
  option?: { label: string; value: string }
) {
  return RemoveTones(option?.label ?? "")
    .toLowerCase()
    .includes(RemoveTones(input.toLowerCase()));
}
