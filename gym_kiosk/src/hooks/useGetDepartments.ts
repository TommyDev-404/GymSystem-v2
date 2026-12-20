import {
   useQuery,
 } from "@tanstack/react-query";
 
import * as api from "../features/auth/api/auth-api";

export const useGetDepartments = () => {
   return useQuery({
      queryKey: ["departments"],
      queryFn: api.getDepartments,
   });
};
 