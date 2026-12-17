
from flask import Flask, jsonify, request, send_from_directory, session
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from contextlib import contextmanager
from functools import wraps
from datetime import timedelta
import psycopg
from psycopg.rows import dict_row
import os
import uuid
import re


# =========================================
# CONFIGURACIÓN DE FLASK
# =========================================

app = Flask(__name__)

ENTORNO_PRODUCCION = (
    os.environ.get("RENDER") is not None
    or os.environ.get("FLASK_ENV") == "production"
)

SECRET_KEY = os.environ.get("SECRET_KEY")

if ENTORNO_PRODUCCION and not SECRET_KEY:
    raise RuntimeError(
        "Debes configurar la variable SECRET_KEY en el servidor."
    )

app.config["SECRET_KEY"] = (
    SECRET_KEY or "clave-temporal-desarrollo-sultepec-conecta"
)

CORS(
    app,
    origins=[
        os.environ.get("FRONTEND_URL", "http://localhost:5173")
    ],
    supports_credentials=True
)

app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = (
    "None" if ENTORNO_PRODUCCION else "Lax"
)
app.config["SESSION_COOKIE_SECURE"] = ENTORNO_PRODUCCION
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=7)


# =========================================
# CONFIGURACIÓN GENERAL
# =========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATABASE_URL = os.environ.get("DATABASE_URL")

UPLOAD_FOLDER = os.environ.get(
    "UPLOAD_FOLDER",
    os.path.join(BASE_DIR, "uploads")
)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

MAX_IMAGE_SIZE = 5 * 1024 * 1024

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# =========================================
# CONEXIÓN A LA BASE DE DATOS
# =========================================

@contextmanager
def obtener_conexion():
    if not DATABASE_URL:
        raise RuntimeError("Falta configurar la variable DATABASE_URL.")

    conexion = psycopg.connect(
        DATABASE_URL,
        row_factory=dict_row
    )

    try:
        yield conexion
        conexion.commit()
    except Exception:
        conexion.rollback()
        raise
    finally:
        conexion.close()

# =========================================
# INICIALIZAR BASE DE DATOS
# =========================================

def inicializar_db():

    with obtener_conexion() as conexion:

        conexion.execute("""
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario TEXT NOT NULL UNIQUE,
                contrasena TEXT NOT NULL
            )
        """)

        conexion.execute("""
            CREATE TABLE IF NOT EXISTS negocios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                categoria TEXT NOT NULL,
                descripcion TEXT NOT NULL,
                horario TEXT NOT NULL,
                telefono TEXT NOT NULL,
                ubicacion TEXT NOT NULL,
                imagen TEXT,
                propietario_id INTEGER,
                latitud REAL,
                longitud REAL,
                FOREIGN KEY (propietario_id)
                    REFERENCES usuarios(id)
            )
        """)

        columnas = conexion.execute(
            "PRAGMA table_info(negocios)"
        ).fetchall()

        nombres_columnas = [
            columna["name"] for columna in columnas
        ]

        if "propietario_id" not in nombres_columnas:
            conexion.execute("""
                ALTER TABLE negocios
                ADD COLUMN propietario_id INTEGER
            """)

        if "latitud" not in nombres_columnas:
            conexion.execute("""
                ALTER TABLE negocios
                ADD COLUMN latitud REAL
            """)

        if "longitud" not in nombres_columnas:
            conexion.execute("""
                ALTER TABLE negocios
                ADD COLUMN longitud REAL
            """)


# =========================================
# VALIDAR IMÁGENES
# =========================================

def imagen_valida(nombre):

    return (
        "." in nombre
        and nombre.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


# =========================================
# GUARDAR UNA IMAGEN
# =========================================

def guardar_imagen(archivo):

    if not archivo or not archivo.filename:
        return None

    nombre_seguro = secure_filename(archivo.filename)

    if not imagen_valida(nombre_seguro):
        raise ValueError(
            "Formato de imagen no permitido. "
            "Utiliza JPG, JPEG, PNG o WEBP."
        )

    archivo.stream.seek(0, os.SEEK_END)
    tamanio = archivo.stream.tell()
    archivo.stream.seek(0)

    if tamanio > MAX_IMAGE_SIZE:
        raise ValueError(
            "La fotografía debe pesar máximo 5 MB."
        )

    extension = nombre_seguro.rsplit(".", 1)[1].lower()

    nombre = f"{uuid.uuid4().hex}.{extension}"

    ruta = os.path.join(UPLOAD_FOLDER, nombre)

    archivo.save(ruta)

    return nombre


# =========================================
# ELIMINAR ARCHIVO DE IMAGEN
# =========================================

def eliminar_archivo_imagen(nombre):

    if not nombre:
        return

    # No intentar borrar una URL externa.
    if nombre.startswith(("http://", "https://")):
        return

    ruta = os.path.join(UPLOAD_FOLDER, nombre)

    if os.path.isfile(ruta):

        try:
            os.remove(ruta)

        except OSError:
            app.logger.warning(
                "No se pudo eliminar la imagen: %s",
                nombre
            )


# =========================================
# CONVERTIR NEGOCIO A DICCIONARIO
# =========================================

def negocio_a_dict(negocio):

    datos = dict(negocio)

    imagen_original = datos.get("imagen")

    if imagen_original:

        if imagen_original.startswith(("http://", "https://")):
            url_imagen = imagen_original
        else:
            url_imagen = f"/uploads/{imagen_original}"

        datos["imagen"] = url_imagen

        datos["imagenes"] = [{
            "id": None,
            "url": url_imagen,
            "principal": True
        }]

    else:
        datos["imagenes"] = []

    return datos


# =========================================
# OBTENER DATOS DEL FORMULARIO
# =========================================

def obtener_datos():

    return {
        "nombre": request.form.get("nombre", "").strip(),
        "categoria": request.form.get("categoria", "").strip(),
        "descripcion": request.form.get("descripcion", "").strip(),
        "horario": request.form.get("horario", "").strip(),
        "telefono": request.form.get("telefono", "").strip(),
        "ubicacion": request.form.get(
            "ubicacion",
            "Punto seleccionado en el mapa"
        ).strip()
    }


# =========================================
# VALIDAR TELÉFONO
# =========================================

def telefono_valido(telefono):

    return telefono == "" or bool(
        re.fullmatch(r"\d{10}", telefono)
    )


# =========================================
# VALIDAR CAMPOS OBLIGATORIOS
# =========================================

def campos_obligatorios_validos(datos):

    campos = [
        datos["nombre"],
        datos["categoria"],
        datos["descripcion"],
        datos["horario"],
        datos["ubicacion"]
    ]

    return all(campos)


# =========================================
# VALIDAR COORDENADAS
# =========================================

def obtener_coordenadas():

    try:

        latitud = float(request.form.get("latitud", ""))
        longitud = float(request.form.get("longitud", ""))

        if not (-90 <= latitud <= 90):
            raise ValueError()

        if not (-180 <= longitud <= 180):
            raise ValueError()

        return latitud, longitud

    except (ValueError, TypeError):

        raise ValueError(
            "Selecciona una ubicación válida en el mapa."
        )


# =========================================
# PROTEGER RUTAS DE PROPIETARIOS
# =========================================

def requiere_sesion(funcion):

    @wraps(funcion)
    def decorador(*args, **kwargs):

        if not session.get("usuario_id"):
            return jsonify({
                "error": "Debes iniciar sesión para realizar esta acción."
            }), 401

        return funcion(*args, **kwargs)

    return decorador


# =========================================
# INICIO
# =========================================

@app.route("/", methods=["GET"])
def inicio():

    return "Servidor de Sultepec Conecta funcionando correctamente."


# =========================================
# SALUDO
# =========================================

@app.route("/api/saludo", methods=["GET"])
def saludo():

    return jsonify({
        "mensaje": "Bienvenido a Sultepec Conecta",
        "estado": "ok"
    })


# =========================================
# REGISTRAR USUARIO
# =========================================

@app.route("/api/usuarios/registro", methods=["POST"])
def registrar_usuario():

    datos = request.get_json(silent=True) or {}

    usuario = datos.get("usuario", "")
    contrasena = datos.get("contrasena", "")

    if not isinstance(usuario, str) or not isinstance(contrasena, str):
        return jsonify({
            "error": "Los datos proporcionados no son válidos."
        }), 400

    usuario = usuario.strip()

    if not usuario or not contrasena:
        return jsonify({
            "error": "El usuario y la contraseña son obligatorios."
        }), 400

    if len(usuario) < 3:
        return jsonify({
            "error": "El usuario debe tener al menos 3 caracteres."
        }), 400

    if len(contrasena) < 8:
        return jsonify({
            "error": "La contraseña debe tener al menos 8 caracteres."
        }), 400

    hash_contrasena = generate_password_hash(
        contrasena,
        method="pbkdf2:sha256",
        salt_length=16
    )

    try:

        with obtener_conexion() as conexion:

            conexion.execute("""
                INSERT INTO usuarios (usuario, contrasena)
                VALUES (%s, %s)
            """, (usuario, hash_contrasena))

        return jsonify({
            "mensaje": "Cuenta creada correctamente."
        }), 201

    except psycopg.IntegrityError:

        return jsonify({
            "error": "Ese nombre de usuario ya está registrado."
        }), 409


# =========================================
# INICIAR SESIÓN
# =========================================

@app.route("/api/usuarios/login", methods=["POST"])
def iniciar_sesion():

    datos = request.get_json(silent=True) or {}

    usuario = datos.get("usuario", "")
    contrasena = datos.get("contrasena", "")

    if not isinstance(usuario, str) or not isinstance(contrasena, str):
        return jsonify({
            "error": "Los datos proporcionados no son válidos."
        }), 400

    usuario = usuario.strip()

    with obtener_conexion() as conexion:

        cuenta = conexion.execute(
            "SELECT * FROM usuarios WHERE usuario = %s",
            (usuario,)
        ).fetchone()

    if cuenta is None or not check_password_hash(
        cuenta["contrasena"], contrasena
    ):

        return jsonify({
            "error": "Usuario o contraseña incorrectos."
        }), 401

    session.clear()

    session["usuario_id"] = cuenta["id"]
    session.permanent = True

    return jsonify({
        "mensaje": "Sesión iniciada correctamente.",
        "usuario": {
            "id": cuenta["id"],
            "usuario": cuenta["usuario"]
        }
    }), 200


# =========================================
# CONSULTAR SESIÓN ACTUAL
# =========================================

@app.route("/api/usuarios/sesion", methods=["GET"])
def consultar_sesion():

    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "autenticado": False
        }), 200

    with obtener_conexion() as conexion:

        usuario = conexion.execute(
            "SELECT id, usuario FROM usuarios WHERE id = %s",
            (usuario_id,)
        ).fetchone()

    if usuario is None:

        session.clear()

        return jsonify({
            "autenticado": False
        }), 200

    return jsonify({
        "autenticado": True,
        "usuario": dict(usuario)
    }), 200


# =========================================
# CERRAR SESIÓN
# =========================================

@app.route("/api/usuarios/logout", methods=["POST"])
def cerrar_sesion():

    session.clear()

    return jsonify({
        "mensaje": "Sesión cerrada correctamente."
    }), 200


# =========================================
# MOSTRAR TODOS LOS NEGOCIOS
# =========================================

@app.route("/api/negocios", methods=["GET"])
def listar_negocios():

    with obtener_conexion() as conexion:

        negocios = conexion.execute(
            "SELECT * FROM negocios ORDER BY id DESC"
        ).fetchall()

    return jsonify([
        negocio_a_dict(negocio) for negocio in negocios
    ]), 200


# =========================================
# MOSTRAR NEGOCIOS DEL PROPIETARIO
# =========================================

@app.route("/api/mis-negocios", methods=["GET"])
@requiere_sesion
def listar_mis_negocios():

    propietario_id = session["usuario_id"]

    with obtener_conexion() as conexion:

        negocios = conexion.execute("""
            SELECT * FROM negocios
            WHERE propietario_id = %s
            ORDER BY id DESC
        """, (propietario_id,)).fetchall()

    return jsonify([
        negocio_a_dict(negocio) for negocio in negocios
    ]), 200


# =========================================
# REGISTRAR NEGOCIO
# =========================================

@app.route("/api/negocios", methods=["POST"])
@requiere_sesion
def registrar_negocio():

    datos = obtener_datos()

    if not campos_obligatorios_validos(datos):
        return jsonify({
            "error": "Completa todos los campos obligatorios."
        }), 400

    if not telefono_valido(datos["telefono"]):
        return jsonify({
            "error": "El teléfono debe contener exactamente 10 dígitos."
        }), 400

    try:
        latitud, longitud = obtener_coordenadas()

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    imagen_guardada = None

    try:

        archivo = request.files.get("imagen")

        if archivo and archivo.filename:
            imagen_guardada = guardar_imagen(archivo)

        propietario_id = session["usuario_id"]

        with obtener_conexion() as conexion:

            cursor = conexion.execute("""
                INSERT INTO negocios (
                    nombre,
                    categoria,
                    descripcion,
                    horario,
                    telefono,
                    ubicacion,
                    imagen,
                    propietario_id,
                    latitud,
                    longitud
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
            """, (
                datos["nombre"],
                datos["categoria"],
                datos["descripcion"],
                datos["horario"],
                datos["telefono"],
                datos["ubicacion"],
                imagen_guardada,
                propietario_id,
                latitud,
                longitud
            ))

            negocio_id = cursor.fetchone()["id"]

            negocio = conexion.execute(
                "SELECT * FROM negocios WHERE id = %s",
                (negocio_id,)
            ).fetchone()

        return jsonify({
            "mensaje": "Negocio registrado correctamente.",
            "negocio": negocio_a_dict(negocio)
        }), 201

    except ValueError as error:

        eliminar_archivo_imagen(imagen_guardada)

        return jsonify({
            "error": str(error)
        }), 400

    except Exception:

        eliminar_archivo_imagen(imagen_guardada)

        app.logger.exception("Error al registrar negocio.")

        return jsonify({
            "error": "Ocurrió un error al registrar el negocio."
        }), 500


# =========================================
# CONSULTAR UN NEGOCIO
# =========================================

@app.route("/api/negocios/<int:negocio_id>", methods=["GET"])
def obtener_negocio(negocio_id):

    with obtener_conexion() as conexion:

        negocio = conexion.execute(
            "SELECT * FROM negocios WHERE id = %s",
            (negocio_id,)
        ).fetchone()

    if negocio is None:
        return jsonify({
            "error": "Negocio no encontrado."
        }), 404

    return jsonify(negocio_a_dict(negocio)), 200


# =========================================
# ACTUALIZAR NEGOCIO
# =========================================

@app.route("/api/negocios/<int:negocio_id>", methods=["PUT"])
@requiere_sesion
def actualizar_negocio(negocio_id):

    datos = obtener_datos()

    if not campos_obligatorios_validos(datos):
        return jsonify({
            "error": "Completa todos los campos obligatorios."
        }), 400

    if not telefono_valido(datos["telefono"]):
        return jsonify({
            "error": "El teléfono debe contener exactamente 10 dígitos."
        }), 400

    try:
        latitud, longitud = obtener_coordenadas()

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    imagen_nueva = None

    try:

        with obtener_conexion() as conexion:

            actual = conexion.execute(
                "SELECT * FROM negocios WHERE id = %s",
                (negocio_id,)
            ).fetchone()

            if actual is None:
                return jsonify({
                    "error": "Negocio no encontrado."
                }), 404

            if actual["propietario_id"] != session["usuario_id"]:
                return jsonify({
                    "error": "No tienes permiso para editar este negocio."
                }), 403

            imagen = actual["imagen"]

            nueva_imagen = request.files.get("imagen")

            if nueva_imagen and nueva_imagen.filename:
                imagen_nueva = guardar_imagen(nueva_imagen)
                imagen = imagen_nueva

            conexion.execute("""
                UPDATE negocios SET
                    nombre = %s,
                    categoria = %s,
                    descripcion = %s,
                    horario = %s,
                    telefono = %s,
                    ubicacion = %s,
                    imagen = %s,
                    latitud = %s,
                    longitud = %s
                WHERE id = %s
            """, (
                datos["nombre"],
                datos["categoria"],
                datos["descripcion"],
                datos["horario"],
                datos["telefono"],
                datos["ubicacion"],
                imagen,
                latitud,
                longitud,
                negocio_id
            ))

            negocio = conexion.execute(
                "SELECT * FROM negocios WHERE id = %s",
                (negocio_id,)
            ).fetchone()

        if imagen_nueva and actual["imagen"]:
            eliminar_archivo_imagen(actual["imagen"])

        return jsonify({
            "mensaje": "Negocio actualizado correctamente.",
            "negocio": negocio_a_dict(negocio)
        }), 200

    except ValueError as error:

        eliminar_archivo_imagen(imagen_nueva)

        return jsonify({
            "error": str(error)
        }), 400

    except Exception:

        eliminar_archivo_imagen(imagen_nueva)

        app.logger.exception("Error al actualizar negocio.")

        return jsonify({
            "error": "Ocurrió un error al actualizar el negocio."
        }), 500


# =========================================
# ELIMINAR NEGOCIO
# =========================================

@app.route("/api/negocios/<int:negocio_id>", methods=["DELETE"])
@requiere_sesion
def eliminar_negocio(negocio_id):

    with obtener_conexion() as conexion:

        negocio = conexion.execute(
            "SELECT * FROM negocios WHERE id = %s",
            (negocio_id,)
        ).fetchone()

        if negocio is None:
            return jsonify({
                "error": "Negocio no encontrado."
            }), 404

        if negocio["propietario_id"] != session["usuario_id"]:
            return jsonify({
                "error": "No tienes permiso para eliminar este negocio."
            }), 403

        imagen_principal = negocio["imagen"]

        conexion.execute(
            "DELETE FROM negocios WHERE id = %s",
            (negocio_id,)
        )

    eliminar_archivo_imagen(imagen_principal)

    return jsonify({
        "mensaje": "Negocio eliminado correctamente."
    }), 200


# =========================================
# MOSTRAR FOTOGRAFÍAS
# =========================================

@app.route("/uploads/<nombre>", methods=["GET"])
def mostrar_imagen(nombre):

    return send_from_directory(UPLOAD_FOLDER, nombre)


# =========================================
# MANEJO DE ERRORES
# =========================================

@app.errorhandler(413)
def archivo_demasiado_grande(error):

    return jsonify({
        "error": "La fotografía supera el límite permitido de 10 MB."
    }), 413


# =========================================
# INICIALIZAR BASE DE DATOS
# =========================================


# =========================================
# INICIAR SERVIDOR LOCAL
# =========================================

if __name__ == "__main__":

    puerto = int(os.environ.get("FLASK_PORT", 5001))

    app.run(
        host="127.0.0.1",
        port=puerto,
        debug=True
    )
