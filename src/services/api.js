// Single entry point: pages import everything from "services/api".
// Each file below handles one ERD table. To use a real backend later,
// rewrite the functions inside those files with fetch() calls.
export * from "./servicesApi";
export * from "./appointmentsApi";
export * from "./paymentsApi";
export * from "./feedbackApi";
export * from "./usersApi";
export * from "./dashboardApi";
