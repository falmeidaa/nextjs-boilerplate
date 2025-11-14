"use client";

import { Provider } from "react-redux";

import { ReduxGlobalStateAdapter } from "../../infra/adapters/global-state/redux";

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={ReduxGlobalStateAdapter.getInstance().getStore()}>{children}</Provider>;
}
