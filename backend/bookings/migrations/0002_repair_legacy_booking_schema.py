from django.db import migrations


class Migration(migrations.Migration):
    """Bring legacy MySQL booking tables in line with the current model.

    Earlier project versions created ``bookings_booking`` as a JSON package
    table.  The migration history was later replaced with a food-booking
    schema, leaving MySQL without the relational booking columns even though
    Django considered 0001 applied.  The columns are nullable so existing
    legacy rows remain readable; every newly created food booking supplies all
    of them.
    """

    dependencies = [("bookings", "0001_initial")]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunSQL(
                    """
                    ALTER TABLE bookings_booking
                        ADD COLUMN listing_id bigint NULL,
                        ADD COLUMN date date NULL,
                        ADD COLUMN time time(6) NULL,
                        ADD COLUMN people_count integer unsigned NOT NULL DEFAULT 1,
                        ADD COLUMN booking_status varchar(20) NOT NULL DEFAULT 'PENDING'
                    """,
                    reverse_sql=migrations.RunSQL.noop,
                ),
            ],
            state_operations=[],
        ),
    ]
