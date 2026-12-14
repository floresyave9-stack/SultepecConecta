def formatear_nombre(nombre):
    return nombre.strip().title()

def categoria_valida(categoria):
    categorias = ["Salud", "Alimentos", "Transporte", "Servicios"]
    return categoria in categorias

def telefono_valido(telefono):
    return telefono.isdigit() and len(telefono) == 10