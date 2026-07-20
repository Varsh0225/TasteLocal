import { api } from "./api";


export const userService = {

  list: async()=>{

    return api.get(
      "/auth/admin/users/"
    );

  }

};