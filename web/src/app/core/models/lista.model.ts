/** Canción tal como la define el contrato de la API. */
export interface Cancion {
  titulo: string | null;
  artista: string | null;
  album: string | null;
  anno: string | null;
  genero: string | null;
}

/** Lista de reproducción tal como la define el contrato de la API. */
export interface ListaReproduccion {
  nombre: string;
  descripcion: string | null;
  canciones: Cancion[];
}
