# Generated manually for dropping OCCUPATIONS_POSTE table

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('manutention', '0007_add_id_poste_to_navires'),
    ]

    operations = [
        # Supprimer la table OCCUPATIONS_POSTE
        migrations.RunSQL(
            sql="""
            DROP TABLE IF EXISTS "OCCUPATIONS_POSTE" CASCADE;
            """,
            reverse_sql="""
            -- Pas de rollback possible pour la suppression de table
            """
        ),
    ]
