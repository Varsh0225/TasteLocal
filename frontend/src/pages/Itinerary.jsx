import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { itineraryService } from "../services/itineraryService";
import { listingService } from "../services/listingService";
import { flightService } from "../services/flightService";
import { attractionService } from "../services/attractionService";
import { hotelService } from "../services/hotelService";
import { integrationService } from "../services/integrationService";

import { useToast } from "../context/ToastContext";
import { getApiError } from "../services/api";
import { money } from "../utils/format";

import {
EmptyState,
ErrorState
} from "../components/Skeleton";



const readSelection=(key)=>
JSON.parse(
localStorage.getItem(key)||"[]"
).map(String);



const writeSelection=(key,value)=>

localStorage.setItem(
key,
JSON.stringify(value.map(String))
);



const normalize=(data)=>{

if(Array.isArray(data))
return data;

if(Array.isArray(data?.results))
return data.results;

return [];

};



const itemPrice=(item)=>

Number(

item?.price ||

item?.ticket_price ||

item?.price_per_night ||

0

);




export default function Itinerary(){


const navigate=useNavigate();

const {
showToast
}=useToast();




const [plans,setPlans]=useState([]);

const [listings,setListings]=useState([]);

const [flights,setFlights]=useState([]);

const [rooms,setRooms]=useState([]);

const [attractions,setAttractions]=useState([]);





const [
selectedListings,
setSelectedListings
]=useState([]);



const [
selectedFlights,
setSelectedFlights
]=useState([]);



const [
selectedRooms,
setSelectedRooms
]=useState([]);



const [
selectedAttractions,
setSelectedAttractions
]=useState([]);





const [
loading,
setLoading
]=useState(true);



const [
saving,
setSaving
]=useState(false);



const [
asking,
setAsking
]=useState(false);



const [
error,
setError
]=useState("");



const [
suggestion,
setSuggestion
]=useState("");







const load=async()=>{


setLoading(true);


try{


const [

itineraryRes,

listingRes,

flightRes,

roomRes,

attractionRes

]=await Promise.allSettled([


itineraryService.list(),

listingService.list(),

flightService.list(),

hotelService.rooms(),

attractionService.list()


]);





setPlans(

itineraryRes.status==="fulfilled"

?

normalize(itineraryRes.value.data)

:

[]

);




setListings(

listingRes.status==="fulfilled"

?

normalize(listingRes.value.data)

:

[]

);




setFlights(

flightRes.status==="fulfilled"

?

normalize(flightRes.value.data)

:

[]

);




setRooms(

roomRes.status==="fulfilled"

?

normalize(roomRes.value.data)

:

[]

);




setAttractions(

attractionRes.status==="fulfilled"

?

normalize(attractionRes.value.data)

:

[]

);





setSelectedListings(
readSelection("selectedFoods")
);



setSelectedFlights(
readSelection("selectedFlights")
);



setSelectedRooms(
readSelection("selectedRooms")
);



setSelectedAttractions(
readSelection("selectedAttractions")
);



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

load();

},[]);






useEffect(()=>{

writeSelection(
"selectedFoods",
selectedListings
);

},[selectedListings]);



useEffect(()=>{

writeSelection(
"selectedFlights",
selectedFlights
);

},[selectedFlights]);



useEffect(()=>{

writeSelection(
"selectedRooms",
selectedRooms
);

},[selectedRooms]);



useEffect(()=>{

writeSelection(
"selectedAttractions",
selectedAttractions
);

},[selectedAttractions]);






const selectedItems=useMemo(()=>({



food:

listings.filter(item=>

selectedListings.includes(
String(item.id)
)

),



flights:

flights.filter(item=>

selectedFlights.includes(
String(item.id)
)

),



hotels:

rooms.filter(item=>

selectedRooms.includes(
String(item.id)
)

),



attractions:

attractions.filter(item=>

selectedAttractions.includes(
String(item.id)
)

)



}),[

listings,

flights,

rooms,

attractions,

selectedListings,

selectedFlights,

selectedRooms,

selectedAttractions

]);






const total=[

...selectedItems.food,

...selectedItems.flights,

...selectedItems.hotels,

...selectedItems.attractions

].reduce(

(sum,item)=>

sum+itemPrice(item),

0

);





const toggle=(id,array,setter)=>{


const value=String(id);



if(array.includes(value)){


setter(

array.filter(
x=>x!==value
)

);


}

else{


setter(

[
...array,
value
]

);


}


};

const saveTrip = async()=>{

setSaving(true);


try{


await itineraryService.create({

title:"My TasteLocal Trip",

listing_ids:selectedListings.map(Number),

flight_ids:selectedFlights.map(Number),

room_ids:selectedRooms.map(Number),

attraction_ids:selectedAttractions.map(Number)

});



showToast(
"Itinerary saved successfully"
);



load();



}

catch(err){


showToast(
getApiError(err),
"error"
);


}

finally{

setSaving(false);

}


};






const askAI=async()=>{


setAsking(true);


try{


const {data}=await integrationService.itinerary({

duration_hours:8,

pace:"BALANCED"

});



setSuggestion(

data.summary ||

"AI itinerary generated successfully."

);


}

catch(err){


setSuggestion(

"Explore local food, hotels and flights for a balanced trip."

);


}

finally{


setAsking(false);


}


};






const checkout=()=>{


navigate(

"/checkout",

{

state:{

foods:selectedItems.food,

flights:selectedItems.flights,

hotels:selectedItems.hotels,

total:total

}

}

);


};






if(loading)

return(

<section className="page-shell">

<div className="detail-loading"/>

</section>

);






if(error)

return(

<section className="page-shell">

<ErrorState

message={error}

onRetry={load}

/>

</section>

);





return(

<section className="page-shell itinerary-layout">



<div>


<h1>
🧳 Build Your TasteLocal Trip
</h1>





<div className="panel-form">



<h2>
🍴 Food Experience
</h2>


<Picker

items={listings}

selected={selectedListings}

toggle={(id)=>

toggle(

id,

selectedListings,

setSelectedListings

)

}

/>






<h2>
✈ Flights
</h2>


<Picker

items={flights}

selected={selectedFlights}

toggle={(id)=>

toggle(

id,

selectedFlights,

setSelectedFlights

)

}

/>






<h2>
🏨 Hotels
</h2>


<Picker

items={rooms}

selected={selectedRooms}

toggle={(id)=>

toggle(

id,

selectedRooms,

setSelectedRooms

)

}

/>







<h2>
📍 Attractions
</h2>


<Picker

items={attractions}

selected={selectedAttractions}

toggle={(id)=>

toggle(

id,

selectedAttractions,

setSelectedAttractions

)

}

/>









<div className="metrics-grid">


<article>

<span>
Total Cost
</span>


<strong>

{money(total)}

</strong>


</article>




<article>

<span>
Selected Items
</span>


<strong>

{

selectedItems.food.length +

selectedItems.flights.length +

selectedItems.hotels.length

}

</strong>


</article>


</div>









<div

style={{

display:"flex",

gap:"10px",

flexWrap:"wrap",

marginTop:"20px"

}}

>



<button

className="btn btn-primary"

onClick={saveTrip}

disabled={saving}

>


{

saving

?

"Saving..."

:

"💾 Save Itinerary"

}


</button>







<button

className="btn btn-secondary"

onClick={askAI}

disabled={asking}

>


{

asking

?

"Generating..."

:

"🤖 Ask AI"

}


</button>








<button

className="btn btn-light"

onClick={checkout}

>


💳 Continue Payment


</button>



</div>





{

suggestion &&


<div className="assistant-card">


<h3>
🤖 AI Suggestion
</h3>


<p>

{suggestion}

</p>


</div>


}



</div>



</div>










<div className="table-card">



<h2>
🗺 Trip Summary
</h2>





{

[

...selectedItems.food,

...selectedItems.flights,

...selectedItems.hotels

].map((item,index)=>(


<div

key={index}

className="itinerary-item"

>


<h3>

{

item.name ||

item.title ||

item.airline ||

item.hotel_name ||

"Item"

}


</h3>



<p>

{money(itemPrice(item))}

</p>



</div>


))


}








{

selectedItems.food.length===0 &&

selectedItems.flights.length===0 &&

selectedItems.hotels.length===0 &&


<EmptyState

title="No items selected"

message="Choose food, flights and hotels"

 />


}








<hr/>





<h2>
💾 Saved Trips
</h2>





{

plans.length ?


plans.map(plan=>(


<div

key={plan.id}

className="itinerary-item"

>


<h3>

{plan.title}

</h3>


<p>

Total:

{money(plan.total_cost || 0)}

</p>



<button

className="btn btn-light"

onClick={()=>{


localStorage.setItem(

"checkoutItineraryId",

plan.id

);


navigate("/checkout");


}}

>

💳 Checkout

</button>



</div>


))


:

<EmptyState

title="No saved itinerary"

message="Save your first trip"

/>


}



</div>






</section>

);


}








function Picker({

items,

selected,

toggle

}){


return(


<div className="itinerary-item">


{

items.length ?


items.map(item=>(


<label

key={item.id}

style={{

display:"block",

marginBottom:"10px"

}}

>


<input

type="checkbox"

checked={

selected.includes(

String(item.id)

)

}

onChange={()=>toggle(item.id)}

/>


{" "}


{

item.title ||

item.name ||

item.airline ||

item.hotel_name ||

"Item"

}



</label>


))


:


<p>
No data available
</p>


}



</div>


);


}