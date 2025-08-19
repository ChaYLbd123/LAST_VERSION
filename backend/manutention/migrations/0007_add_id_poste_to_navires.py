# Generated manually for adding id_poste to NAVIRES table

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('manutention', '0006_absencesnondeclarees_affectations_chefescaleavance_and_more'),
    ]

    operations = [
        # Ajouter la colonne id_poste à la table NAVIRES
        migrations.RunSQL(
            sql="""
            ALTER TABLE "NAVIRES" 
            ADD COLUMN "id_poste" VARCHAR(20) NULL;
            
            -- Créer un index partiel pour empêcher 2 navires "A QUAI" sur le même poste
            CREATE UNIQUE INDEX "unique_poste_navire_a_quai" 
            ON "NAVIRES" ("id_poste") 
            WHERE "etat_navire" = 'A QUAI';
            """,
            reverse_sql="""
            DROP INDEX IF EXISTS "unique_poste_navire_a_quai";
            ALTER TABLE "NAVIRES" DROP COLUMN IF EXISTS "id_poste";
            """
        ),
    ]
