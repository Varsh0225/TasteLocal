import { useEffect, useState } from "react";
import { vendorService } from "../services/vendorService";
import { ErrorState, EmptyState } from "../components/Skeleton";
import { getApiError } from "../services/api";


export default function AdminVendors() {

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const load = async () => {

    setLoading(true);
    setError("");

    try {

      const { data } = await vendorService.adminList();

      setVendors(data);

    } catch (loadError) {

      setError(getApiError(loadError));

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {
    load();
  }, []);



  return (

    <section className="page-shell">

      <div className="section-heading">

        <div>
          <p className="eyebrow">
            Admin
          </p>

          <h1>
            Vendors Management
          </h1>
        </div>


        <button
          className="btn btn-primary"
          onClick={load}
        >
          Refresh
        </button>

      </div>



      {loading && (
        <div className="detail-loading" />
      )}



      {error && (

        <ErrorState
          message={error}
          onRetry={load}
        />

      )}



      {!loading && !error && (

        <section className="table-card">


          {vendors.length === 0 ? (

            <EmptyState

              title="No vendors found"

              message="Registered vendors will appear here after vendor profiles are created."

            />

          ) : (

            <>

              <div className="vendor-table vendor-header">

                <strong>Name</strong>
                <strong>Email</strong>
                <strong>Business</strong>
                <strong>Location</strong>
                <strong>Contact</strong>
                <strong>Rating</strong>

              </div>



              {
                vendors.map((vendor) => (

                  <div
                        className="vendor-table vendor-row"
                        key={vendor.id}
                        >

                    <span>
                      {vendor.user_name || "N/A"}
                    </span>


                    <span>
                      {vendor.user_email || "N/A"}
                    </span>


                    <span>
                      {vendor.business_name || "N/A"}
                    </span>


                    <span>
                      {vendor.location || "N/A"}
                    </span>


                    <span>
                      {vendor.contact_info || "N/A"}
                    </span>


                    <span>
                      ⭐ {vendor.rating || 0}
                    </span>


                  </div>

                ))
              }


            </>

          )}


        </section>

      )}


    </section>

  );

}