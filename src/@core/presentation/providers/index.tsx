import ReduxProvider from "./redux";

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return <ReduxProvider>{children}</ReduxProvider>;
};
