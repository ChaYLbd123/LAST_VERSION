from django.db import connection
from django.utils import timezone

def table_exists(name_lower: str) -> bool:
    with connection.cursor() as cur:
        cur.execute("""
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = current_schema()
              AND lower(table_name) = %s
        """, [name_lower])
        return cur.fetchone() is not None

with connection.cursor() as cur:
    # 1) Nettoyage des anciennes occupations PA001..PA004 si OCCUPATIONS_POSTE existe
    if table_exists('occupations_poste'):
        cur.execute("""
            SELECT lower(column_name)
            FROM information_schema.columns
            WHERE table_schema = current_schema()
              AND lower(table_name) = %s
        """, ['occupations_poste'])
        cols_occ = {r[0] for r in cur.fetchall()}
        fk_col = 'poste_id' if 'poste_id' in cols_occ else ('id_poste' if 'id_poste' in cols_occ else None)
        if fk_col:
            cur.execute('DELETE FROM "OCCUPATIONS_POSTE" WHERE ' + fk_col + ' IN (%s,%s,%s,%s)',
                        ['PA001','PA002','PA003','PA004'])
            print('🧹 Occupations supprimées pour PA001..PA004 (si présentes).')
        else:
            print('⚠️ Aucune FK poste détectée dans OCCUPATIONS_POSTE; on continue.')
    else:
        print('ℹ️ Table OCCUPATIONS_POSTE absente; on continue.')

    # 2) Colonnes de POSTE_ACCOSTAGE
    cur.execute("""
        SELECT lower(column_name)
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND lower(table_name) = %s
        ORDER BY ordinal_position
    """, ['poste_accostage'])
    pa_cols = [r[0] for r in cur.fetchall()]
    pa_set = set(pa_cols)
    print('cols(POSTE_ACCOSTAGE)=', pa_cols)

    required = ['id_poste','nom_poste','longueur_poste_en_m','largeur_poste_en_m','profondeur_poste_en_m']
    missing = [c for c in required if c not in pa_set]
    if missing:
        raise RuntimeError('Colonnes manquantes dans POSTE_ACCOSTAGE: ' + ', '.join(missing))

    optional = []
    defaults = {}
    if 'type_poste' in pa_set:
        optional.append('type_poste'); defaults['type_poste'] = 'QUAI'
    if 'statut_poste' in pa_set:
        optional.append('statut_poste'); defaults['statut_poste'] = 'DISPONIBLE'
    if 'capacite_max_navires' in pa_set:
        optional.append('capacite_max_navires'); defaults['capacite_max_navires'] = 2
    if 'notes' in pa_set:
        optional.append('notes'); defaults['notes'] = ''
    now = timezone.now()
    if 'date_creation' in pa_set:
        optional.append('date_creation'); defaults['date_creation'] = now
    if 'date_modification' in pa_set:
        optional.append('date_modification'); defaults['date_modification'] = now

    all_cols = required + optional
    placeholders = ','.join(['%s'] * len(all_cols))
    insert_sql = 'INSERT INTO "POSTE_ACCOSTAGE" (' + ', '.join(all_cols) + ') VALUES (' + placeholders + ')'

    # 3) Reset + insert de TES 8 postes
    cur.execute('DELETE FROM "POSTE_ACCOSTAGE"')

    rows_base = [
        ('12',    'Poste 12',    220, 40, 12),
        ('13',    'Poste 13',    240, 45, 13),
        ('14',    'Poste 14',    180, 35, 10),
        ('15',    'Poste 15',    260, 45, 13),
        ('16',    'Poste 16',    300, 50, 14),
        ('16BIS', 'Poste 16BIS', 160, 30,  9),
        ('17',    'Poste 17',    200, 38, 12),
        ('RORO',  'Poste RORO',  180, 32, 11),
    ]

    rows_full = []
    for base in rows_base:
        data = list(base)
        for col in optional:
            data.append(defaults[col])
        rows_full.append(tuple(data))

    cur.executemany(insert_sql, rows_full)

    cur.execute('SELECT id_poste, nom_poste FROM "POSTE_ACCOSTAGE" ORDER BY id_poste')
    print('✅ Postes =', cur.fetchall())
