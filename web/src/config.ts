export const STUDENT_PREFIX = "2001:db8:1066";

export const RIVE_STATE_MACHINE = "SM_Main";

export function getRiveAssetUrl(): string {
  return `${import.meta.env.BASE_URL}rive/pixelforge-ipv6.riv`;
}
