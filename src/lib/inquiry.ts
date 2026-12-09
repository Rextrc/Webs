export type Inquiry = {
  name: string;
  email: string;
  shootType: string;
  location: string;
  budget: string;
  message: string;
};

export const LIMITS = { name: 120, email: 200, shootType: 80, location: 160, budget: 80, message: 5000 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiry(input: Partial<Record<keyof Inquiry, unknown>>) {
  const value = (key: keyof Inquiry) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  const data: Inquiry = {
    name: value("name"),
    email: value("email"),
    shootType: value("shootType"),
    location: value("location"),
    budget: value("budget"),
    message: value("message"),
  };
  const errors: Partial<Record<keyof Inquiry, string>> = {};
  if (!data.name) errors.name = "Please add your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please add a valid email address.";
  if (!data.shootType) errors.shootType = "Please choose a type of shoot.";
  if (data.message.length < 10) errors.message = "Tell me a little more about the project.";
  for (const [key, max] of Object.entries(LIMITS) as [keyof Inquiry, number][]) {
    if (data[key].length > max) errors[key] = `Please keep this under ${max} characters.`;
  }
  return { data, errors, valid: Object.keys(errors).length === 0 };
}
