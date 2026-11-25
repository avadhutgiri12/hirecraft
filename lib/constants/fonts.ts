export const ATS_SAFE_FONTS = [
  { value: "Inter", label: "Inter (Default)" },
  { value: "Roboto", label: "Roboto" },
  { value: "Lato", label: "Lato" },
  { value: "Open Sans", label: "Open Sans" },
  { value: "Source Sans Pro", label: "Source Sans Pro" },
  { value: "Montserrat", label: "Montserrat" },
  { value: "Nunito", label: "Nunito" },
  { value: "PT Sans", label: "PT Sans" },
  { value: "Georgia", label: "Georgia (Serif)" },
  { value: "Times New Roman", label: "Times New Roman (Serif)" },
  { value: "Cambria", label: "Cambria (Serif)" },
  { value: "Garamond", label: "Garamond (Serif)" },
] as const;

export type ATSFont = (typeof ATS_SAFE_FONTS)[number]["value"];