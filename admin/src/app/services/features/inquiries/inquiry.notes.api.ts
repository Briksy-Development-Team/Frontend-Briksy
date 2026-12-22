import axiosInstance from "../../api/axiosInstance";
import { getAuth } from "../../../modules/auth/core/AuthHelpers";

const getBasePath = () => {
  const abilities = getAuth()?.abilities ?? [];
  return abilities.some((role) => role === "super_admin" || role === "super_admin_employee") ? "/super-admin" : "/admin";
};

export type InquiryNote = { id: string; body: string; created_at?: string | null; user?: string | null };

export const addInquiryNoteApi = async (inquiryId: string, body: string): Promise<InquiryNote> => {
  const response = await axiosInstance.post<{ data: InquiryNote }>(`${getBasePath()}/inquiries/${inquiryId}/notes`, { body });
  return response.data.data;
};
