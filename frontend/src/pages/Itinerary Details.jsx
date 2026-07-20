import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { itineraryService } from "../services/itineraryService";
import { getApiError } from "../services/api";
import { money } from "../utils/format";
import { ErrorState } from "../components/Skeleton";


export default function ItineraryDetails() {


  const { id } = useParams();

  const navigate = useNavigate();


  const [trip, setTrip] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");



  const loadTrip = async () => {


    try {


      setLoading(true);

      setError("");



      const { data } =
        await itineraryService.list();



      const plans = Array.isArray(data)

        ? data

        : data.results || [];




      const selected = plans.find(

        (item) =>

          String(item.id) === String(id)

      );




      if (!selected) {


        setError(
          "Itinerary not found."
        );


      }

      else {


        setTrip(selected);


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


    loadTrip();


  },[]);






  const goCheckout = () => {


    navigate(

      "/checkout",

      {

        state:{

          itinerary:trip

        }

      }

    );


  };





  if(loading){


    return (

      <section className="page-shell">

        <div className="detail-loading"/>

      </section>

    );


  }






  if(error){


    return (

      <section className="page-shell">


        <ErrorState

          message={error}

          onRetry={loadTrip}

        />


      </section>

    );


  }






  return (

    <section className="page-shell">



      <button

        className="btn btn-light"

        onClick={()=>navigate("/itinerary")}

      >

        ← Back To Itinerary


      </button>







      <div className="table-card">



        <h1>

          {trip.title}

        </h1>




        <p>

          Review your complete travel package.

        </p>





        <hr/>






        {/* FOOD */}

        <h2>

          🍴 Food Experiences

        </h2>



        {

          trip.listings?.length ?


          trip.listings.map(food=>(


            <div

              key={food.id}

              className="itinerary-item"

            >


              <h3>

                {food.title}

              </h3>



              <p>

                📍 {food.location}

              </p>



              <strong>

                {money(food.price)}

              </strong>



            </div>


          ))


          :

          <p>

            No food selected.

          </p>


        }








        {/* FLIGHTS */}


        <h2>

          ✈ Flights

        </h2>



        {

          trip.flights?.length ?


          trip.flights.map(flight=>(


            <div

              key={flight.id}

              className="itinerary-item"

            >


              <h3>

                {flight.airline}

              </h3>



              <p>

                {flight.flight_number}

              </p>




              <p>

                {flight.departure_city}

                {" → "}

                {flight.arrival_city}


              </p>




              <strong>

                {money(

                  flight.price ||

                  flight.ticket_price

                )}

              </strong>



            </div>


          ))


          :

          <p>

            No flights selected.

          </p>


        }








        {/* HOTELS */}


        <h2>

          🏨 Hotels

        </h2>



        {


          trip.rooms?.length ?


          trip.rooms.map(room=>(


            <div

              key={room.id}

              className="itinerary-item"

            >



              <h3>

                {room.hotel_name}

              </h3>



              <p>

                Room:

                {" "}

                {room.room_type}

              </p>



              <strong>

                {money(room.price)}

              </strong>



            </div>



          ))


          :

          <p>

            No hotels selected.

          </p>


        }








        {/* ATTRACTIONS */}


        <h2>

          📍 Attractions

        </h2>




        {


          trip.attractions?.length ?


          trip.attractions.map(place=>(


            <div

              key={place.id}

              className="itinerary-item"

            >



              <h3>

                {place.name}

              </h3>




              <p>

                {place.city}

              </p>




              <strong>

                {money(

                  place.ticket_price ||

                  place.price

                )}

              </strong>




            </div>


          ))


          :

          <p>

            No attractions selected.

          </p>


        }








        <hr/>





        <h2>

          Total Cost :

          {" "}

          {money(trip.total_cost || 0)}


        </h2>






        <button


          className="btn btn-primary"


          style={{

            width:"100%",

            marginTop:"25px"

          }}



          onClick={goCheckout}


        >


          Proceed To Checkout


        </button>





      </div>


    </section>

  );


}