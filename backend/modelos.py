class Negocio:
    def __init__(self, nombre, categoria, telefono, localidad):
        self.nombre = nombre
        self.categoria = categoria
        self.telefono = telefono
        self.localidad = localidad

    def a_diccionario(self):
        return {
            "nombre": self.nombre,
            "categoria": self.categoria,
            "telefono": self.telefono,
            "localidad": self.localidad
        }