import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";

import {
  fetchStaffApi,
  createStaffApi,
  updateStaffApi,
  deleteStaffApi,
  bulkDeleteStaffApi,
} from "./staff.api";

import { mapStaff } from "./staff.mapper";
import axios from "axios";

import type { Staff, StaffFormValues, GetStaffParams } from "./staff.types";

type StaffState = {
  data: Staff[];
  total: number;
  loading: boolean;
  listRequestId?: string;
  error: string | null;

  isModalOpen: boolean;
  editingStaff: Staff | null;

  deleteModalOpen: boolean;
  deletingStaff: Staff | null;

  saving: boolean;
};

const initialState: StaffState = {
  data: [],
  total: 0,
  loading: false,
  error: null,

  isModalOpen: false,
  editingStaff: null,

  deleteModalOpen: false,
  deletingStaff: null,

  saving: false,
};

export const fetchStaff = createAsyncThunk(
  "staff/fetch",
  async (params: GetStaffParams & { organizationId?: string }) => {
    const { organizationId, ...listParams } = params;
    const res = await fetchStaffApi(listParams, organizationId);

    return {
      data: res.data.map(mapStaff),
      total: res.total,
    };
  },
);

export const saveStaff = createAsyncThunk(
  "staff/save",
  async (payload: { id?: string; values: StaffFormValues }) => {
    let response;
    try {
      if (payload.id) {
        response = await updateStaffApi(payload.id, payload.values);
      } else {
        response = await createStaffApi(payload.values);
      }
      return { id: payload.id ?? null, staff: response?.data ?? null };
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      throw new Error(message || "Unable to save staff member.");
    }
  },
);

export const deleteStaff = createAsyncThunk(
  "staff/delete",
  async (id: string) => {
    await deleteStaffApi(id);
    return id;
  },
);

export const bulkDeleteStaff = createAsyncThunk(
  "staff/bulkDelete",
  async (ids: string[]) => {
    try {
      await bulkDeleteStaffApi(ids);
      return ids;
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      throw new Error(message || "Unable to delete the selected staff members.");
    }
  },
);

const staffSlice = createSlice({
  name: "staff",

  initialState,

  reducers: {
    openStaffModal(state, action: PayloadAction<Staff | null>) {
      state.isModalOpen = true;
      state.editingStaff = action.payload;
    },

    closeStaffModal(state) {
      state.isModalOpen = false;
      state.editingStaff = null;
    },

    openDeleteStaffModal(state, action: PayloadAction<Staff>) {
      state.deleteModalOpen = true;
      state.deletingStaff = action.payload;
    },

    closeDeleteStaffModal(state) {
      state.deleteModalOpen = false;
      state.deletingStaff = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchStaff.pending, (state, action) => {
        state.listRequestId = action.meta.requestId;
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchStaff.fulfilled, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;
        state.listRequestId = undefined;
        state.loading = false;
        state.data = action.payload.data;
        state.total = action.payload.total;
      })

      .addCase(fetchStaff.rejected, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;
        state.listRequestId = undefined;
        state.loading = false;
        state.error = action.error.message ?? "Failed to fetch staff";
      })

      .addCase(saveStaff.pending, (state) => {
        state.saving = true;
      })

      .addCase(saveStaff.fulfilled, (state, action) => {
        state.saving = false;
        state.isModalOpen = false;
        state.editingStaff = null;

        const saved = action.payload.staff;
        if (saved) {
          const mapped = mapStaff(saved);
          const existingIndex = state.data.findIndex((staff) => staff.id === mapped.id);

          if (existingIndex >= 0) {
            state.data[existingIndex] = mapped;
          } else if (!action.payload.id) {
            // Keep the newly-created staff visible immediately. The normal
            // list refetch still reconciles pagination and server ordering.
            state.data = [mapped, ...state.data];
            state.total += 1;
          }
        }
      })

      .addCase(saveStaff.rejected, (state) => {
        state.saving = false;
      })

      .addCase(deleteStaff.fulfilled, (state, action) => {
        state.data = state.data.filter((staff) => staff.id !== action.payload);

        state.deleteModalOpen = false;
        state.deletingStaff = null;
      })
      .addCase(bulkDeleteStaff.fulfilled, (state, action) => {
        const deletedIds = new Set(action.payload);
        state.data = state.data.filter((staff) => !deletedIds.has(staff.id));
        state.total = Math.max(0, state.total - action.payload.length);
      });
  },
});

export const {
  openStaffModal,
  closeStaffModal,
  openDeleteStaffModal,
  closeDeleteStaffModal,
} = staffSlice.actions;

export default staffSlice.reducer;
