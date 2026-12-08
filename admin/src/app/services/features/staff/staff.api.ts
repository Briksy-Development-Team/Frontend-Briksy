import axiosInstance from "../../api/axiosInstance";
import { getAuth } from "../../../modules/auth/core/AuthHelpers";
import { buildApiParams } from "../../utils/buildApiParams";
import type { GetStaffParams, StaffFormValues } from "./staff.types";

const getStaffBasePath = () => {
  const auth = getAuth();
  const abilities = auth?.abilities ?? [];

  return abilities.some((role) => role === "super_admin" || role === "super_admin_employee") ? "/super-admin" : "/admin";
};

export const fetchStaffApi = async (params: GetStaffParams, organizationId?: string) => {
  const path = organizationId
    ? `${getStaffBasePath()}/organizations/${organizationId}/staff`
    : `${getStaffBasePath()}/staff`;
  const res = await axiosInstance.get(path, {
    params: buildApiParams(params),
  });
  const { data, meta } = res.data || {};
  return {
    data: data ?? [],
    total: meta?.pagination?.total ?? 0,
  };
};

export const createStaffApi = async (payload: StaffFormValues) => {
  const res = await axiosInstance.post(`${getStaffBasePath()}/staff`, payload);
  return res.data;
};

export const fetchStaffDefaultsApi = async () => {
  const res = await axiosInstance.get(`${getStaffBasePath()}/staff/defaults`);
  return (res.data?.data?.permissions ?? []) as string[];
};

export const updateStaffApi = async (id: string, payload: StaffFormValues) => {
  const res = await axiosInstance.put(
    `${getStaffBasePath()}/staff/${id}`,
    payload,
  );
  return res.data;
};

export const deleteStaffApi = async (id: string) => {
  await axiosInstance.delete(`${getStaffBasePath()}/staff/${id}`);
};

export const bulkDeleteStaffApi = async (ids: string[]) => {
  await axiosInstance.post(`${getStaffBasePath()}/staff/bulk-delete`, { ids });
};
