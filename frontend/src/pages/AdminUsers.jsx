import { useEffect, useState } from "react";

import { listingService } from "../services/listingService";
import { bookingService } from "../services/bookingService";
import { userService } from "../services/userService";

import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { getApiError } from "../services/api";



export function AdminUsers() {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const load = async () => {

    setLoading(true);
    setError("");

    try {

      const { data } = await userService.list();

        setUsers(data);

    } catch (error) {

        console.log(err);

      setError(
        getApiError(loadError)
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    load();

  }, []);



  return (
    

    <section className="page-shell narrow">

      <p className="eyebrow">
        Admin
      </p>


      <h1>
        Users management
      </h1>



      {
        loading ?

        <div className="detail-loading" />

        :

        error ?

        <ErrorState 
          message={error}
          onRetry={load}
        />

        :

        <div className="table-card">


          {
            users.length== 0 ?

            

            users.map((user)=>(

              <div 
                className="table-row"
                key={user.id}
              >

                <strong>
                  {user.name}
                </strong>


                <span>
                  {user.email}
                </span>


                <span>
                  {user.role}
                </span>


                <span>
                  {
                    user.is_verified
                    ?
                    "Verified"
                    :
                    "Not Verified"
                  }
                </span>


              </div>

            ))

            :

            <EmptyState
              title="No users"
              message="No users found."
            />

          }


        </div>

      }


    </section>

  );

}