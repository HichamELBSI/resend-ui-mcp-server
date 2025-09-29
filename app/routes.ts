import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("emaileditor", "routes/EmailEditor.tsx"),
] satisfies RouteConfig;
