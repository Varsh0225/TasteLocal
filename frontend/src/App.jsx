import { Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";


// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Explore from "./pages/Explore";
import FoodDetails from "./pages/FoodDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Contact from "./pages/Contact";
import MapView from "./pages/MapView";
import ItineraryDetails from "./pages/Itinerary Details";


// User Pages
import Profile from "./pages/Profile";
import Favorites from "./pages/Favorites";


// Booking
import Booking from "./pages/Booking";
import BookingHistory from "./pages/BookingHistory";
import BookTable from "./pages/BookTable";


// Payment
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import Payments from "./pages/Payments";


// Travel Module
import Flights from "./pages/Flights";
import Attractions from "./pages/Attractions";
import Hotels from "./pages/Hotels";
import RoomBooking from "./pages/RoomBooking";
import Itinerary from "./pages/Itinerary";
import Checkout from "./pages/Checkout";


// Confirmation
import Confirmation from "./pages/Confirmation";


// Vendor
import VendorDashboard from "./pages/VendorDashboard";
import VendorProfile from "./pages/VendorProfile";
import ListingForm from "./pages/ListingForm";
import VendorBookings from "./pages/VendorBookings";
import VendorReviews from "./pages/VendorReviews";


// Admin
import AdminDashboard from "./pages/AdminDashboard";
import AdminVendors from "./pages/AdminVendors";
import {
    AdminBookingApprovals,
    AdminListings,
    AdminPaymentHistory,
    AdminReports,
    AdminUsers
} from "./pages/AdminManagement";




export default function App(){


return (

<Routes>


<Route element={<Layout/>}>



{/* ================= PUBLIC ================= */}


<Route index element={<Home/>}/>


<Route path="about" element={<About/>}/>


<Route path="explore" element={<Explore/>}/>


<Route path="food/:id" element={<FoodDetails/>}/>


<Route path="map" element={<MapView/>}/>


<Route path="contact" element={<Contact/>}/>


<Route path="login" element={<Login/>}/>


<Route path="register" element={<Register/>}/>






{/* ================= TOURIST ================= */}



<Route

path="profile"

element={

<ProtectedRoute>

<Profile/>

</ProtectedRoute>

}

/>





<Route

path="favorites"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Favorites/>

</ProtectedRoute>

}

/>





<Route

path="book-table"

element={

<ProtectedRoute roles={["TOURIST"]}>

<BookTable/>

</ProtectedRoute>

}

/>





<Route

path="booking/:listingId"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Booking/>

</ProtectedRoute>

}

/>






<Route

path="payment/:listingId"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Payment/>

</ProtectedRoute>

}

/>

<Route

path="payment"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Payment/>

</ProtectedRoute>

}

/>






<Route

path="bookings"

element={

<ProtectedRoute>

<BookingHistory/>

</ProtectedRoute>

}

/>






{/* ================= TRAVEL MODULE ================= */}




<Route

path="flights"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Flights/>

</ProtectedRoute>

}

/>





<Route

path="attractions"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Attractions/>

</ProtectedRoute>

}

/>

<Route

path="hotels"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Hotels/>

</ProtectedRoute>

}

/>

<Route

path="rooms/:roomId/book"

element={

<ProtectedRoute roles={["TOURIST"]}>

<RoomBooking/>

</ProtectedRoute>

}

/>






<Route

path="itinerary"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Itinerary/>

</ProtectedRoute>

}

/>






<Route

path="itinerary Details"

element={

<ProtectedRoute roles={["TOURIST"]}>

<ItineraryDetails/>

</ProtectedRoute>

}
/>





<Route

path="checkout"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Checkout/>

</ProtectedRoute>

}

/>






<Route

path="payment-success"

element={

<ProtectedRoute roles={["TOURIST"]}>

<PaymentSuccess/>

</ProtectedRoute>

}

/>

<Route

path="payments"

element={

<ProtectedRoute roles={["TOURIST"]}>

<Payments/>

</ProtectedRoute>

}

/>








{/* ================= CONFIRMATION ================= */}



<Route

path="confirmation"

element={<Confirmation/>}

/>








{/* ================= VENDOR ================= */}



<Route

path="vendor"

element={

<ProtectedRoute roles={["VENDOR"]}>

<VendorDashboard/>

</ProtectedRoute>

}

/>





<Route

path="vendor/dashboard"

element={

<ProtectedRoute roles={["VENDOR"]}>

<VendorDashboard/>

</ProtectedRoute>

}

/>






<Route

path="vendor/profile"

element={

<ProtectedRoute roles={["VENDOR"]}>

<VendorProfile/>

</ProtectedRoute>

}

/>






<Route

path="vendor/listings/new"

element={

<ProtectedRoute roles={["VENDOR"]}>

<ListingForm/>

</ProtectedRoute>

}

/>





<Route

path="vendor/listings/:id/edit"

element={

<ProtectedRoute roles={["VENDOR"]}>

<ListingForm/>

</ProtectedRoute>

}

/>






<Route

path="vendor/bookings"

element={

<ProtectedRoute roles={["VENDOR"]}>

<VendorBookings/>

</ProtectedRoute>

}

/>





<Route

path="vendor/reviews"

element={

<ProtectedRoute roles={["VENDOR"]}>

<VendorReviews/>

</ProtectedRoute>

}

/>









{/* ================= ADMIN ================= */}




<Route

path="admin"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminDashboard/>

</ProtectedRoute>

}

/>





<Route

path="admin/users"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminUsers/>

</ProtectedRoute>

}

/>






<Route

path="admin/vendors"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminVendors/>

</ProtectedRoute>

}

/>





<Route

path="admin/listings"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminListings/>

</ProtectedRoute>

}

/>





<Route

path="admin/reports"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminReports/>

</ProtectedRoute>

}

/>

<Route

path="admin/booking-approvals"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminBookingApprovals/>

</ProtectedRoute>

}

/>

<Route

path="admin/payment-history"

element={

<ProtectedRoute roles={["ADMIN"]}>

<AdminPaymentHistory/>

</ProtectedRoute>

}

/>





</Route>


</Routes>


);


}
