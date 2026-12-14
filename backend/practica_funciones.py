def categoria_valida(categoria):
    categorias = ["Salud", "Alimentos", "Transporte", "Servicios"]
    return categoria in categorias

print(categoria_valida("Salud"))
print(categoria_valida("Videojuegos"))