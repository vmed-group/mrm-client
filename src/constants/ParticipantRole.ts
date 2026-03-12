enum ParticipantRole {
  OWNER = 1,
  PARTNER = 10,
  VIEWER = 90,
}

export function GetParticipantRoleName(role: ParticipantRole): string {
  switch (role) {
    case ParticipantRole.OWNER:
      return "Chịu trách nhiệm";
    case ParticipantRole.PARTNER:
      return "Người phối hợp";
    case ParticipantRole.VIEWER:
      return "Người xem";
    default:
      return "";
  }
}

export default ParticipantRole;
