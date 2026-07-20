import { api } from "./api";


export const bookingService = {


    list: async () => {

        return api.get(
            "/bookings/"
        );

    },


    create: async (data) => {

        return api.post(
            "/bookings/",
            data
        );

    },


    updateStatus: async (id, status) => {

        return api.patch(
            `/bookings/${id}/status/`,
            {
                status
            }
        );

    }


};
