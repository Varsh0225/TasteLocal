import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ErrorState } from "../components/Skeleton";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../services/api";
import { hotelService } from "../services/hotelService";
import { money } from "../utils/format";


export default function RoomBooking(){

    const { roomId } = useParams();

    const navigate = useNavigate();

    const { showToast } = useToast();



    const [room,setRoom] = useState(null);

    const [loading,setLoading] = useState(true);

    const [error,setError] = useState("");



    const [form,setForm] = useState({

        check_in:"",

        check_out:"",

        guests:1

    });



    const loadRoom = async()=>{


        try{

            setLoading(true);

            setError("");

            const {data} =
            await hotelService.room(roomId);


            setRoom(data);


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

        loadRoom();

    },[roomId]);





    const calculateNights=(start,end)=>{


        const first =
        new Date(start);


        const last =
        new Date(end);



        const diff =
        last-first;



        return Math.max(

            1,

            Math.ceil(
                diff /
                (1000*60*60*24)
            )

        );

    };





    const submit=(e)=>{

        e.preventDefault();



        if(!form.check_in ||
           !form.check_out){


            showToast(
                "Select check in and check out dates",
                "error"
            );

            return;

        }



        const checkIn =
        new Date(form.check_in);


        const checkOut =
        new Date(form.check_out);



        if(checkOut <= checkIn){


            showToast(

                "Check out must be after check in",

                "error"

            );


            return;

        }




        navigate(
            "/payment",
            {

            state:{

                bookingType:"HOTEL",



                bookingPayload:{


                    room_id:Number(roomId),


                    check_in:
                    form.check_in,


                    check_out:
                    form.check_out,


                    guests:
                    Number(form.guests)

                },



                summary:{


                    title:

                    `${room?.hotel_name} - ${room?.room_type}`,



                    amount:

                    Number(room?.price || 0)
                    *
                    calculateNights(

                        form.check_in,

                        form.check_out

                    ),



                    details:

                    `${form.check_in} to ${form.check_out}, ${form.guests} guest(s)`

                }

            }

        });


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

            onRetry={loadRoom}

            />

        </section>

    );






    return(


<section className="page-shell booking-layout">


<article className="booking-summary">


<h1>

{room?.hotel_name}

</h1>


<p>

{room?.hotel_city}

</p>


<h3>

{room?.room_type}

</h3>



<strong>

{money(room?.price)}
/ night

</strong>



</article>




<form

className="panel-form"

onSubmit={submit}

>



<p className="eyebrow">

Confirm Booking

</p>



<h2>

Select stay dates

</h2>




<label>

<span>

Check in

</span>


<input

type="date"

required

min={
new Date()
.toISOString()
.split("T")[0]
}


value={form.check_in}


onChange={(e)=>

setForm({

...form,

check_in:e.target.value

})

}

/>

</label>





<label>

<span>

Check out

</span>


<input

type="date"

required

min={form.check_in}


value={form.check_out}



onChange={(e)=>

setForm({

...form,

check_out:e.target.value

})

}

/>


</label>





<label>

<span>

Guests

</span>


<input

type="number"

min="1"

max={room?.capacity || 10}

value={form.guests}



onChange={(e)=>

setForm({

...form,

guests:e.target.value

})

}

/>


</label>




<button

className="btn btn-primary"

>

Continue to Payment

</button>



</form>



</section>


);


}