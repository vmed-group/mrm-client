enum WarehouseTicketType {
  INITIAL = 1,
  IMPORT = 10,
  EXPORT = 20,
  TRANSFER = 30,
  SALE = 40,
  GIFT = 50,
}

export function GetWarehouseTicketTypeName(type: WarehouseTicketType): string {
  switch (type) {
    case WarehouseTicketType.INITIAL:
      return "Khởi tạo";
    case WarehouseTicketType.IMPORT:
      return "Nhập kho";
    case WarehouseTicketType.EXPORT:
      return "Xuất kho";
    case WarehouseTicketType.TRANSFER:
      return "Chuyển kho";
    case WarehouseTicketType.SALE:
      return "Bán hàng";
    case WarehouseTicketType.GIFT:
      return "Quà tặng";
    default:
      return "";
  }
}

export default WarehouseTicketType;
