import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="CRMLead",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(blank=True, max_length=150)),
                ("email", models.EmailField(max_length=254)),
                ("role", models.CharField(blank=True, max_length=30)),
                ("activity_type", models.CharField(max_length=60)),
                ("purpose", models.TextField(blank=True)),
                ("source", models.CharField(default="TasteLocal", max_length=60)),
                ("hubspot_contact_id", models.CharField(blank=True, max_length=80)),
                ("hubspot_note_id", models.CharField(blank=True, max_length=80)),
                ("sync_status", models.CharField(choices=[("PENDING", "Pending"), ("SYNCED", "Synced"), ("FAILED", "Failed")], default="PENDING", max_length=20)),
                ("sync_error", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="crm_leads", to=settings.AUTH_USER_MODEL)),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
    ]
