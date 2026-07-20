import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { ErrorState } from "../components/Skeleton";
import { useToast } from "../context/ToastContext";

import { getApiError } from "../services/api";
import { itineraryService } from "../services/itineraryService";
import { listingService } from "../services/listingService";
import { paymentService } from "../services/paymentService";

import { listingImage, money } from "../utils/format";


export default function Payment(){

    const { listingId } = useParams();

    const location = useLocation();

    const navigate = useNavigate();



    const [listing,setListing] = useState(null);

    const [trip,setTrip] = useState(null);

    const [loading,setLoading] = useState(true);

    const [error,setError] = useState("");

    const [paying,setPaying] = useState(false);

    const [tripCost,setTripCost] = useState(0);



    const [form,setForm] = useState({

        date:"",
        time:"",
        people_count:1

    });



    const {showToast} = useToast();



    const travelState =
        location.state?.bookingType
        ? location.state
        : null;



    const loadData = async()=>{

        try{

            setLoading(true);

            setError("");



            // FOOD DETAILS

            if(
                listingId &&
                listingId !== "no-listing"
            ){

                const {data} =
                    await listingService.detail(listingId);


                setListing(data);

            }



            // Existing booking details

            if(location.state?.bookingDetails){

                setForm(current=>({

                    ...current,

                    ...location.state.bookingDetails

                }));

            }




            // Receive itinerary from checkout

            let savedTrip =
                location.state?.itinerary;



            // If not received, load saved itinerary

            if(
                !savedTrip &&
                (!listingId ||
                listingId==="no-listing")
            ){

                const {data} =
                    await itineraryService.list();


                savedTrip =
                    Array.isArray(data)
                    ? data[0]
                    : data;

            }




            if(savedTrip){

                setTrip(savedTrip);



                const total =

                    savedTrip.total_cost ||

                    [

                        ...(savedTrip.listings || []),

                        ...(savedTrip.flights || []),

                        ...(savedTrip.rooms || [])

                    ]

                    .reduce(

                        (sum,item)=>

                        sum + Number(item.price || 0),

                        0

                    );



                setTripCost(Number(total));

            }



        }

        catch(err){

            setError(
                getApiError(err)
            );

        }

        finally{

            setLoading(false);

        }

    };



    useEffect(()=>{

        loadData();

    },[]);



    const validateHotelDates=(payload)=>{


        if(
            payload?.check_in &&
            payload?.check_out
        ){

            if(
                payload.check_out <=
                payload.check_in
            ){

                throw new Error(
                    "Check out date must be after check in date."
                );

            }

        }

    };



    const submit = async(event)=>{


        event.preventDefault();


        setPaying(true);



        try{


            let payload =
                travelState?.bookingPayload;


            let bookingType =
                travelState?.bookingType;




            // =====================
            // FOOD BOOKING
            // =====================

            if(
                !payload &&
                listing
            ){

                bookingType="FOOD";


                payload={

                    listing_id:Number(listingId),

                    date:form.date,

                    time:form.time,

                    people_count:
                    Number(form.people_count)

                };

            }




            // ==========================
            // FOOD + HOTEL + FLIGHT
            // ITINERARY CHECKOUT
            // ==========================

            if(
                !payload &&
                trip
            ){


                bookingType="ITINERARY";


                payload={


                    itinerary_id:
                    trip.id,


                    listings:
                    trip.listings || [],


                    flights:
                    trip.flights || [],


                    rooms:
                    trip.rooms || [],


                    total_cost:
                    trip.total_cost || tripCost


                };


            }




            if(!payload){

                throw new Error(

                    "No food, hotel, flight or itinerary selected for payment."

                );

            }





            if(
                bookingType==="HOTEL"
            ){

                validateHotelDates(payload);

            }





            const finalPayload={


                booking_type:
                bookingType,


                ...payload


            };



            console.log(
                "PAYMENT DATA:",
                finalPayload
            );



            const {data}=

                await paymentService.demoPayment(

                    finalPayload

                );



            showToast(

                "Demo payment completed successfully"

            );



            navigate(

                "/payment-success",

                {

                    replace:true,

                    state:data

                }

            );



        }


        catch(err){


            console.error(
                "PAYMENT ERROR:",
                err
            );


            showToast(

                err.response

                ? getApiError(err)

                : err.message,

                "error"

            );

        }


        finally{

            setPaying(false);

        }


    };

        if(loading)

    return (

        <section className="page-shell">

            <div className="detail-loading"/>

        </section>

    );




    if(error)

    return (

        <section className="page-shell">

            <ErrorState

                message={error}

                onRetry={loadData}

            />

        </section>

    );




    const total =

        travelState?.summary?.amount ||

        tripCost +

        (

            listing

            ?

            Number(listing.price || 0)

            *

            Number(form.people_count)

            :

            0

        );





    return (

        <section className="page-shell booking-layout">



            {/* LEFT SIDE SUMMARY */}

            <div className="booking-summary">



                {/* FOOD BOOKING */}

                {
                    listing &&

                    <>

                        <img

                            src={listingImage(listing)}

                            alt={listing.title}

                        />


                        <h1>

                            {listing.title}

                        </h1>


                        <p>

                            {listing.location}

                        </p>


                    </>

                }





                {/* ITINERARY PACKAGE */}

                {
                    trip &&

                    <>


                        <h1>

                            TasteLocal Travel Package

                        </h1>



                        <h2>

                            Food Experience

                        </h2>


                        <p>

                        {
                            trip.listings

                            ?.map(

                                item=>

                                item.title

                            )

                            .join(", ")

                            ||

                            "No food selected"

                        }

                        </p>





                        <h2>

                            Flights

                        </h2>


                        <p>

                        {

                            trip.flights

                            ?.map(

                                flight =>

                                `${flight.airline || ""} 
                                ${flight.flight_number || ""}`

                            )

                            .join(", ")

                            ||

                            "No flight selected"

                        }

                        </p>





                        <h2>

                            Hotels

                        </h2>


                        <p>

                        {

                            trip.rooms

                            ?.map(

                                room =>

                                `${room.hotel_name || "Hotel"} 
                                ${room.room_type || ""}`

                            )

                            .join(", ")

                            ||

                            "No hotel selected"

                        }

                        </p>




                    </>

                }







                <h2>

                    Total Amount

                </h2>



                <strong>

                    {money(total)}

                </strong>



            </div>









            {/* PAYMENT FORM */}


            <form

                className="panel-form"

                onSubmit={submit}

            >


                <p className="eyebrow">

                    Demo Payment

                </p>



                <h2>

                    Confirm and Pay

                </h2>





                {
                    listing &&

                    <>

                    <label>


                        <span>

                            Date

                        </span>


                        <input

                            type="date"

                            required

                            value={form.date}


                            onChange={e=>

                                setForm({

                                    ...form,

                                    date:e.target.value

                                })

                            }

                        />


                    </label>







                    <label>


                        <span>

                            Time

                        </span>


                        <input

                            type="time"

                            required

                            value={form.time}


                            onChange={e=>

                                setForm({

                                    ...form,

                                    time:e.target.value

                                })

                            }

                        />


                    </label>








                    <label>


                        <span>

                            People

                        </span>


                        <input

                            type="number"

                            min="1"

                            value={form.people_count}


                            onChange={e=>

                                setForm({

                                    ...form,

                                    people_count:e.target.value

                                })

                            }

                        />


                    </label>



                    </>

                }





                <button


                    className="btn btn-primary"


                    disabled={paying}


                >


                    {

                        paying

                        ?

                        "Processing Payment..."

                        :

                        "Complete Demo Payment"

                    }


                </button>



            </form>




        </section>


    );


}