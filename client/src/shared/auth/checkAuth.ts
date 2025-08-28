import { redirect } from "react-router";
import type { UserType } from "@/shared/types/auth";
import { validate } from "@/shared/api/auth";

export const checkAuth = async () => {
  try {
    const res = await validate();
    const userType: UserType =
      res.role === "STUDENT" ? "student" : "instructor";
    return { userType };
  } catch (error) {
    console.error(error);
    throw redirect("/login");
  }
};
