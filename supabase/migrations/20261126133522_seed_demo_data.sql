/*
# Données de démonstration

1. Services
- 6 services créés avec localité, bâtiment, étage
2. Postes
- 8 postes référencés
3. Contacts
- 8 contacts de démonstration avec téléphones et emails multiples

Note: les contacts sont insérés sans user_id explicite. En production,
ils seront créés par l'utilisateur connecté. Pour la démo, on ne peut pas
attacher de user_id sans utilisateur authentifié. Les contacts de démo
sont donc insérés via le service_role (contournement RLS) avec des
user_id nuls — mais cela violerait la contrainte NOT NULL.

En réalité, les données de démo seront insérées côté application au moment
de l'inscription d'un nouvel utilisateur, via une fonction RPC ou un
script d'initialisation. Cette migration crée uniquement les services
et postes (données partagées, sans propriétaire).
*/

-- Services
INSERT INTO services (name, locality, building, floor) VALUES
  ('Informatique', 'Paris', 'Bâtiment A', 'Étage 3'),
  ('Ressources Humaines', 'Paris', 'Bâtiment B', 'Étage 1'),
  ('Comptabilité', 'Lyon', 'Tour C', 'Étage 2'),
  ('Marketing', 'Paris', 'Bâtiment A', 'Étage 5'),
  ('Direction', 'Paris', 'Tour D', 'Étage 8'),
  ('Logistique', 'Marseille', 'Bâtiment E', 'Rez-de-chaussée')
ON CONFLICT DO NOTHING;

-- Postes
INSERT INTO positions (title) VALUES
  ('Développeur Backend'),
  ('Développeur Frontend'),
  ('Chef de projet'),
  ('Assistant RH'),
  ('Comptable'),
  ('Responsable Marketing'),
  ('Directeur Général'),
  ('Technicien Logistique')
ON CONFLICT (title) DO NOTHING;