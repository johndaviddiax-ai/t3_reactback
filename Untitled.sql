DROP TABLE IF EXISTS assignments, project, roles, users CASCADE;
DROP TABLE IF EXISTS asignacion, proyectos, usuarios, rol CASCADE;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE rol (
  id_rol          INT PRIMARY KEY,
  rol             VARCHAR(30)  NOT NULL,
  descripcion_rol VARCHAR(100) NOT NULL
);

CREATE TABLE usuarios (
  id_usuario     SERIAL PRIMARY KEY,
  nombre_usuario VARCHAR(80)  NOT NULL,
  correo         VARCHAR(120) NOT NULL UNIQUE,
  password       TEXT         NOT NULL
);

CREATE TABLE proyectos (
  id_proyecto     VARCHAR(10) PRIMARY KEY,
  nombre_proyecto VARCHAR(100) NOT NULL
);

CREATE TABLE asignacion (
  id_asignacion   SERIAL PRIMARY KEY,
  id_usuario      INT REFERENCES usuarios(id_usuario),
  id_proyecto     VARCHAR(10) REFERENCES proyectos(id_proyecto),
  id_rol          INT REFERENCES rol(id_rol),
  horas_asignadas INT NOT NULL
);

-- Datos de tu hoja
INSERT INTO rol VALUES
  (1, 'admin',  'acceso total al sistema'),
  (2, 'editor', 'crea y edita contenido'),
  (3, 'lector', 'solo consulta informacion');

INSERT INTO usuarios (nombre_usuario, correo, password) VALUES
  ('Ana perez',     'ana@empresa.com',   crypt('hassecreto1', gen_salt('bf'))),
  ('luis gonzales', 'luis@empresa.com',  crypt('hassecreto2', gen_salt('bf'))),
  ('carla ruiz',    'carla@empresa.com', crypt('hassecreto3', gen_salt('bf')));

INSERT INTO proyectos VALUES
  ('p10', 'portal web'),
  ('p20', 'app movil');

INSERT INTO asignacion (id_usuario, id_proyecto, id_rol, horas_asignadas) VALUES
  (1, 'p10', 1, 15),
  (1, 'p10', 2, 10),
  (2, 'p20', 2, 8),
  (3, 'p10', 3, 20);