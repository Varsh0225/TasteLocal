import {useEffect,useState} from "react";
import {attractionService} from "../services/attractionService";
import {useToast} from "../context/ToastContext";


export default function Attractions(){


const [places,setPlaces]=useState([]);

const {showToast}=useToast();



useEffect(()=>{

load();

},[]);



const load=async()=>{

try{

const {data}=await attractionService.list();

setPlaces(data);

}

catch(error){

showToast(
"Unable to load attractions",
"error"
);

}

};



const addPlace=(id)=>{


let old=
JSON.parse(
localStorage.getItem("selectedAttractions")
||"[]"
);


localStorage.setItem(
"selectedAttractions",
JSON.stringify(
[
...old,
id
]
)
);


showToast(
"Added to itinerary"
);


};



return(

<section className="page-shell attractions-page">


<h1>
Attractions
</h1>



{
places.map(

place=>(

<article className="attraction-card" key={place.id}>
  <img src={place.image} alt={place.name} />
  <div className="attraction-card-content">
    <span className="eyebrow">{place.category}</span>
    <h2>{place.name}</h2>
    <p>{place.description}</p>
    <div className="attraction-card-meta">
      <span>★ {Number(place.rating || 0).toFixed(1)}</span>
      <span>{place.address}</span>
      <strong>${place.price}</strong>
    </div>
  </div>
  <button className="btn btn-primary" onClick={()=>addPlace(place.id)}>Add to trip</button>
</article>

)

)

}



</section>

)


}
