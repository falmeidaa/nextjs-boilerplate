/* eslint-disable @typescript-eslint/no-explicit-any */
import { configureStore, createSlice, Reducer, Slice, Store } from "@reduxjs/toolkit";

import { GlobalState } from "../../../application/protocols";
import { RtkQueryApiHandlerAdapter } from "../api-handler/rtk-query";

export class ReduxGlobalStateAdapter implements GlobalState {
  private static instance: ReduxGlobalStateAdapter;
  private store: Store;
  private globalSlice: Slice;
  private reducers: Map<string, Reducer> = new Map();

  private constructor() {
    this.globalSlice = this.createGlobalSlice();
    this.reducers.set(this.globalSlice.name, this.globalSlice.reducer);
    this.store = this.createStore();
  }

  private createGlobalSlice() {
    return createSlice({
      name: "global",
      initialState: {} as Record<string, any>,
      reducers: {
        setGlobalState: (state, action: { payload: { key: string; value: any } }) => {
          const { key, value } = action.payload;
          state[key] = {
            ...state[key],
            ...value,
          };
        },
      },
    });
  }

  private createStore(): Store {
    const store = configureStore({
      reducer: {
        global: this.globalSlice.reducer,
        [RtkQueryApiHandlerAdapter.getQueryApi().reducerPath]:
          RtkQueryApiHandlerAdapter.getQueryApi().reducer,
        // ...Object.fromEntries(this.reducers),
      },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(RtkQueryApiHandlerAdapter.getQueryApi().middleware),
    });
    this.reducers.set(
      RtkQueryApiHandlerAdapter.getQueryApi().reducerPath,
      RtkQueryApiHandlerAdapter.getQueryApi().reducer,
    );

    return store;
  }

  get<T>(key: string): T | null {
    const state = this.store.getState();
    return (state.global[key] as T) || null;
  }
  set<T>(key: string, value: T): void {
    this.store.dispatch(this.globalSlice.actions.setGlobalState({ key, value }));
  }

  getStore(): Store {
    return this.store;
  }

  static getInstance(): ReduxGlobalStateAdapter {
    if (!ReduxGlobalStateAdapter.instance) {
      ReduxGlobalStateAdapter.instance = new ReduxGlobalStateAdapter();
    }
    return ReduxGlobalStateAdapter.instance;
  }
}
