import Error404 from "@/shared/page/error/Error404.tsx";
import Error403 from "@/shared/page/error/Error403.tsx";
import { Navigate } from "react-router";

export const RouteByAccess = ({
  isAllowed,
  components,
  redirectTo,
}: {
  isAllowed: boolean;
  components: { [key in "allowed" | "notAllowed"]?: React.FC };
  redirectTo?: string;
}) => {
  const Component = isAllowed
    ? components["allowed"]
    : components["notAllowed"];

  if (!Component && redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  if (!Component) {
    return isAllowed ? <Error404 /> : <Error403 />;
  }
  return <Component />;
};
