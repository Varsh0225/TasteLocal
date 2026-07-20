import { api } from "./api";


export const itineraryService = {


    list: () => {

        return api.get(
            "/itinerary/"
        );

    },

    detail: (id) => api.get(`/itinerary/${id}/`),


    create: (data) => {

        return api.post(
            "/itinerary/",
            data
        );

    },


    remove: (id) => {

        return api.delete(
            `/itinerary/${id}/`
        );

    }

};
